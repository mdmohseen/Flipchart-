from fastapi import FastAPI, APIRouter, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import asyncio
from emergentintegrations.llm.openai.video_generation import OpenAIVideoGeneration
from emergentintegrations.llm.openai import OpenAITextToSpeech


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Ensure videos directory exists
VIDEOS_DIR = ROOT_DIR / 'videos'
VIDEOS_DIR.mkdir(exist_ok=True)

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class VideoGenerationRequest(BaseModel):
    prompt: str
    duration: int = 4  # 4, 8, or 12 seconds
    size: str = "1280x720"  # "1280x720", "1792x1024", "1024x1792", "1024x1024"
    voice: str = "alloy"  # Voice for TTS
    model: str = "sora-2"  # "sora-2" or "sora-2-pro"

class VideoMetadata(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    prompt: str
    video_path: str
    audio_path: str
    duration: int
    size: str
    voice: str
    model: str
    status: str = "pending"  # pending, processing, completed, failed
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    error_message: Optional[str] = None

class VideoResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    prompt: str
    video_url: str
    audio_url: str
    duration: int
    size: str
    voice: str
    model: str
    status: str
    created_at: datetime
    error_message: Optional[str] = None


async def generate_video_and_audio(video_id: str, request_data: VideoGenerationRequest):
    """Background task to generate video and audio"""
    try:
        # Update status to processing
        await db.videos.update_one(
            {"id": video_id},
            {"$set": {"status": "processing"}}
        )
        
        # Generate audio first
        logger.info(f"Generating audio for video {video_id}")
        audio_path = str(VIDEOS_DIR / f"{video_id}.mp3")
        tts = OpenAITextToSpeech(api_key=os.environ['EMERGENT_LLM_KEY'])
        audio_bytes = await tts.generate_speech(
            text=request_data.prompt,
            model="tts-1",
            voice=request_data.voice
        )
        with open(audio_path, "wb") as f:
            f.write(audio_bytes)
        
        # Generate video
        logger.info(f"Generating video for {video_id}")
        video_path = str(VIDEOS_DIR / f"{video_id}.mp4")
        video_gen = OpenAIVideoGeneration(api_key=os.environ['EMERGENT_LLM_KEY'])
        video_bytes = video_gen.text_to_video(
            prompt=request_data.prompt,
            model=request_data.model,
            size=request_data.size,
            duration=request_data.duration,
            max_wait_time=600
        )
        
        if video_bytes:
            video_gen.save_video(video_bytes, video_path)
            
            # Update database with completed status
            await db.videos.update_one(
                {"id": video_id},
                {"$set": {
                    "status": "completed",
                    "video_path": video_path,
                    "audio_path": audio_path
                }}
            )
            logger.info(f"Video {video_id} generated successfully")
        else:
            raise Exception("Video generation failed - no bytes returned")
            
    except Exception as e:
        logger.error(f"Error generating video {video_id}: {str(e)}")
        await db.videos.update_one(
            {"id": video_id},
            {"$set": {
                "status": "failed",
                "error_message": str(e)
            }}
        )


@api_router.get("/")
async def root():
    return {"message": "Express Animate API"}

@api_router.post("/generate", response_model=VideoMetadata)
async def generate_video(request: VideoGenerationRequest, background_tasks: BackgroundTasks):
    """Start video generation process"""
    video_id = str(uuid.uuid4())
    
    # Create initial database entry
    video_metadata = VideoMetadata(
        id=video_id,
        prompt=request.prompt,
        video_path="",
        audio_path="",
        duration=request.duration,
        size=request.size,
        voice=request.voice,
        model=request.model,
        status="pending"
    )
    
    doc = video_metadata.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.videos.insert_one(doc)
    
    # Start background task
    background_tasks.add_task(generate_video_and_audio, video_id, request)
    
    return video_metadata

@api_router.get("/videos", response_model=List[VideoResponse])
async def get_videos():
    """Get all videos"""
    videos = await db.videos.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    # Convert to response format
    video_responses = []
    for video in videos:
        if isinstance(video['created_at'], str):
            video['created_at'] = datetime.fromisoformat(video['created_at'])
        
        video_responses.append(VideoResponse(
            id=video['id'],
            prompt=video['prompt'],
            video_url=f"/api/videos/{video['id']}/video" if video.get('video_path') else "",
            audio_url=f"/api/videos/{video['id']}/audio" if video.get('audio_path') else "",
            duration=video['duration'],
            size=video['size'],
            voice=video['voice'],
            model=video['model'],
            status=video['status'],
            created_at=video['created_at'],
            error_message=video.get('error_message')
        ))
    
    return video_responses

@api_router.get("/videos/{video_id}", response_model=VideoResponse)
async def get_video(video_id: str):
    """Get specific video by ID"""
    video = await db.videos.find_one({"id": video_id}, {"_id": 0})
    
    if not video:
        raise HTTPException(status_code=404, detail="Video not found")
    
    if isinstance(video['created_at'], str):
        video['created_at'] = datetime.fromisoformat(video['created_at'])
    
    return VideoResponse(
        id=video['id'],
        prompt=video['prompt'],
        video_url=f"/api/videos/{video['id']}/video" if video.get('video_path') else "",
        audio_url=f"/api/videos/{video['id']}/audio" if video.get('audio_path') else "",
        duration=video['duration'],
        size=video['size'],
        voice=video['voice'],
        model=video['model'],
        status=video['status'],
        created_at=video['created_at'],
        error_message=video.get('error_message')
    )

@api_router.get("/videos/{video_id}/video")
async def serve_video(video_id: str):
    """Serve video file"""
    video = await db.videos.find_one({"id": video_id}, {"_id": 0})
    
    if not video or not video.get('video_path'):
        raise HTTPException(status_code=404, detail="Video not found")
    
    video_path = Path(video['video_path'])
    if not video_path.exists():
        raise HTTPException(status_code=404, detail="Video file not found")
    
    return FileResponse(video_path, media_type="video/mp4")

@api_router.get("/videos/{video_id}/audio")
async def serve_audio(video_id: str):
    """Serve audio file"""
    video = await db.videos.find_one({"id": video_id}, {"_id": 0})
    
    if not video or not video.get('audio_path'):
        raise HTTPException(status_code=404, detail="Audio not found")
    
    audio_path = Path(video['audio_path'])
    if not audio_path.exists():
        raise HTTPException(status_code=404, detail="Audio file not found")
    
    return FileResponse(audio_path, media_type="audio/mpeg")


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()