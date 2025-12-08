import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Download, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function GalleryPage() {
  const navigate = useNavigate();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      const response = await axios.get(`${API}/videos`);
      setVideos(response.data.filter(v => v.status === 'completed'));
    } catch (error) {
      console.error('Error fetching videos:', error);
      toast.error('Failed to load videos');
    } finally {
      setLoading(false);
    }
  };

  const handleVideoClick = (video) => {
    setSelectedVideo(video);
    setIsDialogOpen(true);
  };

  const handleDownload = (video, e) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = `${BACKEND_URL}${video.video_url}`;
    link.download = `express-animate-${video.id}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Video download started!');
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
              Gallery
            </h1>
          </div>
          <Button
            data-testid="nav-studio-btn"
            onClick={() => navigate('/studio')}
            className="bg-[#6366F1] hover:bg-[#5558E3] rounded-full"
          >
            Create New
          </Button>
        </div>
      </nav>

      {/* Gallery Grid */}
      <div className="px-6 md:px-12 lg:px-24 py-12">
        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="w-12 h-12 animate-spin text-[#6366F1]" />
          </div>
        ) : videos.length === 0 ? (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto">
              <Play className="w-20 h-20 text-gray-600 mx-auto mb-6" />
              <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: 'Outfit, sans-serif' }}>
                No videos yet
              </h2>
              <p className="text-gray-400 mb-8" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Start creating your first animated video
              </p>
              <Button
                data-testid="create-first-video-btn"
                onClick={() => navigate('/studio')}
                className="bg-[#6366F1] hover:bg-[#5558E3] rounded-full px-8 py-6"
              >
                Create Video
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {videos.map((video, index) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -5 }}
                className="glass-card rounded-xl overflow-hidden cursor-pointer group"
                onClick={() => handleVideoClick(video)}
                data-testid={`video-card-${video.id}`}
              >
                {/* Video Thumbnail */}
                <div className="aspect-video bg-black/50 relative overflow-hidden">
                  <video
                    src={`${BACKEND_URL}${video.video_url}`}
                    className="w-full h-full object-cover"
                    muted
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <Play className="w-12 h-12 text-white" />
                  </div>
                </div>

                {/* Video Info */}
                <div className="p-4">
                  <p
                    className="text-sm text-white line-clamp-2 mb-3"
                    style={{ fontFamily: 'Manrope, sans-serif' }}
                  >
                    {video.prompt}
                  </p>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>{video.duration}s</span>
                    <span>{video.size}</span>
                  </div>
                  <Button
                    data-testid={`download-btn-${video.id}`}
                    onClick={(e) => handleDownload(video, e)}
                    variant="ghost"
                    size="sm"
                    className="w-full mt-3 hover:bg-white/5"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Video Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl bg-[#0A0A0A] border-white/10">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold" style={{ fontFamily: 'Outfit, sans-serif' }}>
              Video Details
            </DialogTitle>
          </DialogHeader>
          {selectedVideo && (
            <div className="space-y-6">
              {/* Video Player */}
              <div className="aspect-video bg-black rounded-lg overflow-hidden">
                <video
                  data-testid="dialog-video-player"
                  src={`${BACKEND_URL}${selectedVideo.video_url}`}
                  controls
                  autoPlay
                  className="w-full h-full"
                >
                  Your browser does not support the video tag.
                </video>
              </div>

              {/* Video Details */}
              <div className="grid grid-cols-2 gap-4 text-sm" style={{ fontFamily: 'Manrope, sans-serif' }}>
                <div>
                  <span className="text-gray-400">Prompt:</span>
                  <p className="text-white mt-1">{selectedVideo.prompt}</p>
                </div>
                <div>
                  <span className="text-gray-400">Duration:</span>
                  <p className="text-white mt-1">{selectedVideo.duration}s</p>
                </div>
                <div>
                  <span className="text-gray-400">Size:</span>
                  <p className="text-white mt-1">{selectedVideo.size}</p>
                </div>
                <div>
                  <span className="text-gray-400">Voice:</span>
                  <p className="text-white mt-1">{selectedVideo.voice}</p>
                </div>
                <div>
                  <span className="text-gray-400">Model:</span>
                  <p className="text-white mt-1">{selectedVideo.model}</p>
                </div>
                <div>
                  <span className="text-gray-400">Created:</span>
                  <p className="text-white mt-1">
                    {new Date(selectedVideo.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Download Button */}
              <Button
                data-testid="dialog-download-btn"
                onClick={(e) => handleDownload(selectedVideo, e)}
                className="w-full bg-[#6366F1] hover:bg-[#5558E3] rounded-full py-6"
              >
                <Download className="w-5 h-5 mr-2" />
                Download Video
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}