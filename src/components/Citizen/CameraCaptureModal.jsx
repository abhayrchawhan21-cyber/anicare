import React, { useState, useEffect, useRef } from 'react';
import { Camera, X, RefreshCw, CheckCircle2, AlertCircle, Video } from 'lucide-react';

export default function CameraCaptureModal({ isOpen, onClose, onCapturePhoto }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [stream, setStream] = useState(null);
  const [capturedDataUrl, setCapturedDataUrl] = useState(null);
  const [cameraError, setCameraError] = useState('');
  const [isInitializing, setIsInitializing] = useState(true);

  // Start direct camera stream when modal opens
  useEffect(() => {
    if (isOpen) {
      startCameraStream();
    } else {
      stopCameraStream();
    }

    return () => {
      stopCameraStream();
    };
  }, [isOpen]);

  const startCameraStream = async () => {
    setIsInitializing(true);
    setCameraError('');
    setCapturedDataUrl(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Direct live camera API is not supported in this browser. Please use the "Upload from Gallery / File" option.');
      setIsInitializing(false);
      return;
    }

    try {
      // Prefer back/rear camera on mobile devices ('environment'), fallback to user camera
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });

      setStream(mediaStream);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.warn("Camera getUserMedia error:", err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('Camera access permission was denied by the user. Please allow camera permissions in browser settings or choose "Upload from Gallery".');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError('No camera device found on this system. Please select an existing photo from gallery.');
      } else {
        setCameraError(`Camera acquisition error: ${err.message || 'Unable to access camera.'}`);
      }
    } finally {
      setIsInitializing(false);
    }
  };

  const stopCameraStream = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  // Capture current video frame into Canvas
  const handleTakeSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    setCapturedDataUrl(dataUrl);

    // Pause video feed after taking snapshot
    stopCameraStream();
  };

  // Retake photo: restart live stream
  const handleRetake = () => {
    setCapturedDataUrl(null);
    startCameraStream();
  };

  // Confirm photo selection
  const handleConfirmPhoto = () => {
    if (capturedDataUrl) {
      onCapturePhoto(capturedDataUrl);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1100] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 text-white max-w-lg w-full rounded-3xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col max-h-[90vh]">
        
        {/* Top Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-emerald-400" />
            <h3 className="font-extrabold text-sm font-heading tracking-wide">Direct Animal Camera Capture</h3>
          </div>
          <button
            onClick={() => { stopCameraStream(); onClose(); }}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Stream Container */}
        <div className="relative bg-black flex-1 min-h-[300px] flex items-center justify-center overflow-hidden">
          {capturedDataUrl ? (
            // Preview captured snapshot
            <img
              src={capturedDataUrl}
              alt="Captured Animal Snapshot"
              className="w-full h-full object-contain max-h-[400px]"
            />
          ) : (
            // Live Video Feed
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              onLoadedMetadata={() => {
                if (videoRef.current) videoRef.current.play();
              }}
              className={`w-full h-full object-cover max-h-[400px] ${cameraError ? 'hidden' : 'block'}`}
            />
          )}

          {/* Hidden Canvas element for snapshot rendering */}
          <canvas ref={canvasRef} className="hidden" />

          {/* Loading Indicator */}
          {isInitializing && !cameraError && (
            <div className="absolute inset-0 bg-slate-950/80 flex flex-col items-center justify-center space-y-2">
              <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
              <p className="text-xs text-slate-300 font-medium">Opening device camera feed...</p>
            </div>
          )}

          {/* Camera Error / Permission Denied Callout */}
          {cameraError && (
            <div className="p-6 text-center space-y-4 max-w-sm">
              <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
              <div className="space-y-1">
                <h4 className="font-extrabold text-white text-sm">Camera Acquisition Failed</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{cameraError}</p>
              </div>

              {/* Mobile Fallback Input Button */}
              <div className="pt-2">
                <label className="px-4 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl cursor-pointer shadow inline-flex items-center gap-2">
                  <Camera className="w-4 h-4" /> Use Mobile System Camera
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          onCapturePhoto(ev.target.result);
                          onClose();
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Control Bar */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3">
          {capturedDataUrl ? (
            <>
              <button
                type="button"
                onClick={handleRetake}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retake Photo
              </button>

              <button
                type="button"
                onClick={handleConfirmPhoto}
                className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center gap-2 transition-transform active:scale-95"
              >
                <CheckCircle2 className="w-4 h-4" /> Confirm & Use Photo
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => { stopCameraStream(); onClose(); }}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleTakeSnapshot}
                disabled={Boolean(cameraError) || isInitializing}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center gap-2 disabled:opacity-50 transition-transform active:scale-95"
              >
                <Camera className="w-4 h-4" /> Capture Photo Snapshot
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
}
