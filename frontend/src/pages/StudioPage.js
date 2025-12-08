import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Video as VideoIcon, Loader2, Download, Play, Pause } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function StudioPage() {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState('');
  const [duration, setDuration] = useState('4');
  const [size, setSize] = useState('1280x720');
  const [voice, setVoice] = useState('alloy');
  const [model, setModel] = useState('sora-2');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState(null);
  const [pollingInterval, setPollingInterval] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const voices = [
    { value: 'alloy', label: 'Alloy - Neutral' },
    { value: 'echo', label: 'Echo - Smooth' },
    { value: 'fable', label: 'Fable - Expressive' },
    { value: 'onyx', label: 'Onyx - Deep' },
    { value: 'nova', label: 'Nova - Energetic' },
    { value: 'shimmer', label: 'Shimmer - Bright' }
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    setIsGenerating(true);
    setGeneratedVideo(null);

    try {
      const response = await axios.post(`${API}/generate`, {
        prompt,
        duration: parseInt(duration),
        size,
        voice,
        model
      });

      const videoId = response.data.id;
      toast.success('Video generation started!');

      // Start polling for video status
      const interval = setInterval(async () => {
        try {
          const statusResponse = await axios.get(`${API}/videos/${videoId}`);
          const videoData = statusResponse.data;

          if (videoData.status === 'completed') {
            clearInterval(interval);
            setPollingInterval(null);
            setGeneratedVideo(videoData);
            setIsGenerating(false);
            toast.success('Video generated successfully!');
          } else if (videoData.status === 'failed') {
            clearInterval(interval);
            setPollingInterval(null);
            setIsGenerating(false);
            toast.error(`Generation failed: ${videoData.error_message}`);
          }
        } catch (error) {
          console.error('Polling error:', error);
        }
      }, 5000); // Poll every 5 seconds

      setPollingInterval(interval);
    } catch (error) {
      console.error('Generation error:', error);
      toast.error('Failed to start video generation');
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (generatedVideo && generatedVideo.video_url) {
      const link = document.createElement('a');
      link.href = `${BACKEND_URL}${generatedVideo.video_url}`;
      link.download = `express-animate-${generatedVideo.id}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Video download started!');
    }
  };

  const togglePlayPause = () => {
    const video = document.getElementById('generated-video');
    if (video) {
      if (isPlaying) {
        video.pause();
      } else {
        video.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Navigation */}
      <nav className="px-6 md:px-12 lg:px-24 py-6 border-b border-white/10">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-6">
            <Button
              data-testid="back-home-btn"
              onClick={() => navigate('/')}
              variant="ghost"
              className="hover:bg-white/5"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Home
            </Button>
            <h1 className="text-xl md:text-2xl font-black" style={{ fontFamily: 'Outfit, sans-serif' }}>
              Studio
            </h1>
          </div>
          <Button
            data-testid="nav-gallery-btn"
            onClick={() => navigate('/gallery')}
            variant="ghost"
            className="hover:bg-white/5"
          >
            Gallery
          </Button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="px-6 md:px-12 lg:px-24 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-[1800px] mx-auto">
          {/* Configuration Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-4 space-y-6"
          >
            <div className="glass-card p-8 rounded-xl">
              <h2 className="text-2xl font-bold mb-8" style={{ fontFamily: 'Outfit, sans-serif' }}>
                Configure Video
              </h2>

              {/* Prompt */}
              <div className="space-y-3 mb-6">
                <Label htmlFor="prompt" className="text-sm font-semibold" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  Prompt
                </Label>
                <Textarea
                  id="prompt"
                  data-testid="prompt-input"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe the video you want to create..."
                  className="min-h-[120px] bg-white/5 border-white/10 focus:border-[#6366F1]/50 focus:ring-[#6366F1]/20 resize-none"
                  style={{ fontFamily: 'Manrope, sans-serif' }}
                />
              </div>

              {/* Duration */}
              <div className="space-y-3 mb-6">
                <Label className="text-sm font-semibold" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  Duration
                </Label>
                <Select value={duration} onValueChange={setDuration}>
                  <SelectTrigger data-testid="duration-select" className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0A0A0A] border-white/10">
                    <SelectItem value="4">4 seconds</SelectItem>
                    <SelectItem value="8">8 seconds</SelectItem>
                    <SelectItem value="12">12 seconds</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Size */}
              <div className="space-y-3 mb-6">
                <Label className="text-sm font-semibold" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  Size
                </Label>
                <Select value={size} onValueChange={setSize}>
                  <SelectTrigger data-testid="size-select" className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0A0A0A] border-white/10">
                    <SelectItem value="1280x720">1280x720 (HD)</SelectItem>
                    <SelectItem value="1792x1024">1792x1024 (Wide)</SelectItem>
                    <SelectItem value="1024x1792">1024x1792 (Portrait)</SelectItem>
                    <SelectItem value="1024x1024">1024x1024 (Square)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Voice */}
              <div className="space-y-3 mb-6">
                <Label className="text-sm font-semibold" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  Voice
                </Label>
                <Select value={voice} onValueChange={setVoice}>
                  <SelectTrigger data-testid="voice-select" className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0A0A0A] border-white/10">
                    {voices.map((v) => (
                      <SelectItem key={v.value} value={v.value}>
                        {v.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Model */}
              <div className="space-y-3 mb-8">
                <Label className="text-sm font-semibold" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  Model
                </Label>
                <Select value={model} onValueChange={setModel}>
                  <SelectTrigger data-testid="model-select" className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0A0A0A] border-white/10">
                    <SelectItem value="sora-2">Sora 2</SelectItem>
                    <SelectItem value="sora-2-pro">Sora 2 Pro</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Generate Button */}
              <Button
                data-testid="generate-video-btn"
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="w-full bg-[#6366F1] hover:bg-[#5558E3] text-white py-6 rounded-full text-base font-bold shadow-[0_0_30px_-10px_rgba(99,102,241,0.5)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <VideoIcon className="w-5 h-5 mr-2" />
                    Generate Video
                  </>
                )}
              </Button>
            </div>
          </motion.div>

          {/* Video Preview */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-8"
          >
            <div className="glass-card p-8 rounded-xl h-full">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold" style={{ fontFamily: 'Outfit, sans-serif' }}>
                  Preview
                </h2>
                {generatedVideo && (
                  <Button
                    data-testid="download-video-btn"
                    onClick={handleDownload}
                    className="bg-[#6366F1] hover:bg-[#5558E3] rounded-full"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Download
                  </Button>
                )}
              </div>

              <div className="aspect-video bg-black/50 rounded-xl overflow-hidden relative flex items-center justify-center">
                {isGenerating ? (
                  <div className="text-center space-y-4">
                    <Loader2 className="w-16 h-16 animate-spin text-[#6366F1] mx-auto" />
                    <div>
                      <p className="text-lg font-semibold" style={{ fontFamily: 'Manrope, sans-serif' }}>
                        Generating your video...
                      </p>
                      <p className="text-sm text-gray-400 mt-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
                        This may take 2-5 minutes
                      </p>
                    </div>
                  </div>
                ) : generatedVideo ? (
                  <div className="w-full h-full relative group">
                    <video
                      id="generated-video"
                      data-testid="generated-video"
                      className="w-full h-full object-contain"
                      controls
                      src={`${BACKEND_URL}${generatedVideo.video_url}`}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                    >
                      Your browser does not support the video tag.
                    </video>
                  </div>
                ) : (
                  <div className="text-center space-y-4">
                    <VideoIcon className="w-16 h-16 text-gray-600 mx-auto" />
                    <p className="text-gray-500" style={{ fontFamily: 'Manrope, sans-serif' }}>
                      Your generated video will appear here
                    </p>
                  </div>
                )}
              </div>

              {generatedVideo && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 p-6 bg-white/5 rounded-lg border border-white/10"
                >
                  <h3 className="text-sm font-semibold mb-3" style={{ fontFamily: 'Manrope, sans-serif' }}>
                    Video Details
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm" style={{ fontFamily: 'Manrope, sans-serif' }}>
                    <div>
                      <span className="text-gray-400">Prompt:</span>
                      <p className="text-white mt-1">{generatedVideo.prompt}</p>
                    </div>
                    <div>
                      <span className="text-gray-400">Duration:</span>
                      <p className="text-white mt-1">{generatedVideo.duration}s</p>
                    </div>
                    <div>
                      <span className="text-gray-400">Size:</span>
                      <p className="text-white mt-1">{generatedVideo.size}</p>
                    </div>
                    <div>
                      <span className="text-gray-400">Voice:</span>
                      <p className="text-white mt-1">{generatedVideo.voice}</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}