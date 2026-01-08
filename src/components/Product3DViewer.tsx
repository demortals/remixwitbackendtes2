import { Suspense, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, Environment, ContactShadows, Html } from '@react-three/drei';
import { Loader2, RotateCcw, ZoomIn, Move, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ErrorBoundary } from 'react-error-boundary';

interface Product3DViewerProps {
  modelUrl: string;
  fallbackImage?: string;
  className?: string;
}

function Model({ url, onError }: { url: string; onError: () => void }) {
  const [hasError, setHasError] = useState(false);
  
  useEffect(() => {
    // Preload and check if model is accessible
    fetch(url, { method: 'HEAD', mode: 'cors' })
      .catch(() => {
        setHasError(true);
        onError();
      });
  }, [url, onError]);

  if (hasError) {
    return null;
  }

  try {
    const { scene } = useGLTF(url);
    return <primitive object={scene} scale={1} />;
  } catch (e) {
    onError();
    return null;
  }
}

function LoadingSpinner() {
  return (
    <Html center>
      <div className="flex flex-col items-center gap-2 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="text-sm">Loading 3D model...</span>
      </div>
    </Html>
  );
}

function ErrorFallback({ fallbackImage }: { fallbackImage?: string }) {
  if (fallbackImage) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-secondary/30 rounded-[20px]">
        <img 
          src={fallbackImage} 
          alt="Product" 
          className="max-w-full max-h-full object-contain"
        />
      </div>
    );
  }
  
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-secondary/30 rounded-[20px] text-muted-foreground">
      <AlertCircle className="h-8 w-8 mb-2" />
      <span className="text-sm">Unable to load 3D model</span>
    </div>
  );
}

export const Product3DViewer = ({ modelUrl, fallbackImage, className = '' }: Product3DViewerProps) => {
  const [hasError, setHasError] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // If no model URL, show fallback
  if (!modelUrl) {
    if (fallbackImage) {
      return (
        <div className={`relative bg-secondary/30 rounded-[20px] overflow-hidden ${className}`}>
          <img 
            src={fallbackImage} 
            alt="Product" 
            className="w-full h-full object-contain"
          />
        </div>
      );
    }
    return null;
  }

  // Show fallback on error
  if (hasError) {
    return (
      <div className={`relative ${className}`}>
        <ErrorFallback fallbackImage={fallbackImage} />
      </div>
    );
  }

  if (!isClient) {
    return (
      <div className={`relative bg-secondary/30 rounded-[20px] overflow-hidden flex items-center justify-center ${className}`}>
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className={`relative bg-gradient-to-b from-secondary/20 to-secondary/40 rounded-[20px] overflow-hidden touch-none ${className}`}>
      <ErrorBoundary
        fallback={<ErrorFallback fallbackImage={fallbackImage} />}
        onError={() => setHasError(true)}
      >
        <Canvas
          camera={{ position: [0, 0, 4], fov: 45 }}
          onError={() => setHasError(true)}
          style={{ touchAction: 'none' }}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
        >
          <Suspense fallback={<LoadingSpinner />}>
            <ambientLight intensity={0.5} />
            <spotLight 
              position={[10, 10, 10]} 
              angle={0.15} 
              penumbra={1} 
              intensity={1}
              castShadow
            />
            <pointLight position={[-10, -10, -10]} intensity={0.5} />
            
            <Model url={modelUrl} onError={() => setHasError(true)} />
            
            <ContactShadows 
              position={[0, -1.5, 0]} 
              opacity={0.4} 
              scale={10} 
              blur={2} 
              far={4} 
            />
            <Environment preset="city" />
            
            <OrbitControls
              enablePan={false}
              enableZoom={true}
              enableRotate={true}
              minDistance={2}
              maxDistance={10}
              autoRotate
              autoRotateSpeed={0.5}
              touches={{ ONE: 1, TWO: 2 }}
            />
          </Suspense>
        </Canvas>
      </ErrorBoundary>

      {/* Controls hint - simplified for mobile */}
      <div className="absolute bottom-3 left-3 right-3 flex justify-center pointer-events-none">
        <div className="flex items-center gap-3 sm:gap-6 bg-background/80 backdrop-blur-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[10px] sm:text-xs text-muted-foreground">
          <span className="flex items-center gap-1 sm:gap-1.5">
            <RotateCcw className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <span className="hidden xs:inline">Drag to</span> rotate
          </span>
          <span className="flex items-center gap-1 sm:gap-1.5">
            <ZoomIn className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <span className="hidden xs:inline">Pinch to</span> zoom
          </span>
        </div>
      </div>
    </div>
  );
};

// Preview component for admin
export const Product3DPreview = ({ modelUrl }: { modelUrl: string }) => {
  const [hasError, setHasError] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!modelUrl || hasError) {
    return (
      <div className="h-48 bg-secondary/30 rounded-lg flex items-center justify-center text-muted-foreground text-sm">
        {hasError ? 'Unable to load 3D model' : 'No 3D model'}
      </div>
    );
  }

  if (!isClient) {
    return (
      <div className="h-48 bg-secondary/30 rounded-lg flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="h-48 bg-gradient-to-b from-secondary/20 to-secondary/40 rounded-lg overflow-hidden">
      <ErrorBoundary
        fallback={
          <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
            Unable to load 3D model
          </div>
        }
        onError={() => setHasError(true)}
      >
        <Canvas
          camera={{ position: [0, 0, 3], fov: 45 }}
          onError={() => setHasError(true)}
        >
          <Suspense fallback={<LoadingSpinner />}>
            <ambientLight intensity={0.6} />
            <spotLight position={[5, 5, 5]} intensity={0.8} />
            <Model url={modelUrl} onError={() => setHasError(true)} />
            <OrbitControls
              enablePan={false}
              enableZoom={false}
              autoRotate
              autoRotateSpeed={2}
            />
          </Suspense>
        </Canvas>
      </ErrorBoundary>
    </div>
  );
};

export default Product3DViewer;
