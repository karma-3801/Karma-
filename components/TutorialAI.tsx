
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { TutorialData, TutorialStep } from '../types';
import { X, Play, Pause, RotateCcw, Brain, Bot, Zap, ShieldCheck, Activity, User } from 'lucide-react';

interface TutorialAIProps {
  taskTitle: string;
  data: TutorialData;
  onClose: () => void;
  themeColor: string;
}

export const TutorialAI: React.FC<TutorialAIProps> = ({ taskTitle, data, onClose, themeColor }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentSequenceIndex, setCurrentSequenceIndex] = useState(0);
  const [simulationStatus, setSimulationStatus] = useState('Syncing Neural Data...');
  
  const sceneRef = useRef<{ 
    scene: THREE.Scene, 
    camera: THREE.PerspectiveCamera, 
    renderer: THREE.WebGLRenderer,
    humanoid?: THREE.Group,
    nodes: THREE.Mesh[]
  } | null>(null);

  const activeStep = data.steps[currentSequenceIndex];

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(data.instrument === 'yoga' ? 0x0f172a : 0x020617);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 15);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);

    // Floor Grid
    const gridHelper = new THREE.GridHelper(50, 50, 0x1e293b, 0x0f172a);
    gridHelper.position.y = -2;
    scene.add(gridHelper);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);
    const mainLight = new THREE.PointLight(new THREE.Color(themeColor), 2);
    mainLight.position.set(10, 10, 10);
    scene.add(mainLight);

    const nodes: THREE.Mesh[] = [];
    let humanoid: THREE.Group | undefined;

    if (data.instrument === 'yoga') {
        humanoid = new THREE.Group();
        scene.add(humanoid);

        // Create 5 Body Nodes (Head, Hands, Feet)
        const nodeGeo = new THREE.SphereGeometry(0.5, 32, 32);
        const nodeMat = new THREE.MeshStandardMaterial({ 
            color: new THREE.Color(themeColor), 
            emissive: new THREE.Color(themeColor),
            emissiveIntensity: 2
        });

        for(let i = 0; i < 5; i++) {
            const node = new THREE.Mesh(nodeGeo, nodeMat);
            humanoid.add(node);
            nodes.push(node);
            
            // Connectors (Limbs)
            if (i > 0) {
                const connectorGeo = new THREE.CylinderGeometry(0.1, 0.1, 1);
                const connectorMat = new THREE.MeshBasicMaterial({ color: themeColor, transparent: true, opacity: 0.3 });
                const limb = new THREE.Mesh(connectorGeo, connectorMat);
                humanoid.add(limb);
            }
        }
    } else if (data.instrument === 'guitar') {
      const fretboardGeo = new THREE.BoxGeometry(22, 0.4, 4);
      const fretboardMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, metalness: 0.8 });
      const fretboard = new THREE.Mesh(fretboardGeo, fretboardMat);
      scene.add(fretboard);
    } else if (data.instrument === 'piano') {
      const baseGeo = new THREE.BoxGeometry(26, 1.2, 7);
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });
      const base = new THREE.Mesh(baseGeo, baseMat);
      scene.add(base);
    }

    sceneRef.current = { scene, camera, renderer, humanoid, nodes };

    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      if (sceneRef.current) {
        const time = Date.now() * 0.001;
        sceneRef.current.camera.position.x = 10 * Math.sin(time * 0.3);
        sceneRef.current.camera.position.z = 15 * Math.cos(time * 0.3);
        sceneRef.current.camera.lookAt(0, 3, 0);
        renderer.render(scene, camera);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      renderer.dispose();
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, [data.instrument]);

  // Handle Animation Transitions between steps
  useEffect(() => {
    if (!sceneRef.current || data.instrument !== 'yoga') return;
    const { nodes } = sceneRef.current;
    
    // Smoothly reposition skeletal nodes
    activeStep.highlightCoordinates.forEach((coord, i) => {
        if (nodes[i]) {
            // In a real scenario we'd use GSAP or TWEEN.js, here we jump
            nodes[i].position.set(coord.x, coord.y + 3, coord.z || 0);
        }
    });

    setSimulationStatus(`Pose Synced: ${activeStep.title}`);
  }, [currentSequenceIndex, data.instrument]);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentSequenceIndex((prev) => (prev + 1) % data.steps.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isPlaying, data.steps.length]);

  return (
    <div className="fixed inset-0 z-[1000] bg-zinc-950 text-white font-sans overflow-hidden">
      <div ref={containerRef} className="absolute inset-0 z-0"></div>

      {/* Cyber HUD */}
      <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-6 md:p-10">
        
        <div className="flex justify-between items-start pointer-events-auto">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-zinc-900/80 rounded-2xl flex items-center justify-center backdrop-blur-3xl border border-white/10 shadow-[0_0_30px_rgba(255,255,255,0.05)]">
              {data.instrument === 'yoga' ? <User size={28} className="text-white" /> : <Brain size={28} className="text-white" />}
            </div>
            <div>
              <h2 className="text-2xl font-black uppercase tracking-[0.2em] text-white/90">
                {data.instrument === 'yoga' ? 'Zen Neural' : 'Tutorial AI'} 
                <span className="text-white/30 font-light ml-2">Simulation</span>
              </h2>
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">{simulationStatus}</span>
              </div>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="group flex items-center gap-3 px-5 py-3 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/10 transition-all backdrop-blur-xl"
          >
            <span className="text-[10px] font-black uppercase tracking-widest group-hover:text-red-400">Exit Simulation</span>
            <X size={20} className="group-hover:rotate-90 transition-transform" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-8 pointer-events-auto">
          <div className="w-full max-w-2xl bg-zinc-950/60 backdrop-blur-3xl p-8 rounded-[3rem] border border-white/10 shadow-[0_30px_100px_rgba(0,0,0,0.8)]">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/5 text-emerald-400">
                <Activity size={24} />
              </div>
              <div className="flex-1">
                <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em] mb-1">Sequence {currentSequenceIndex + 1} of {data.steps.length}</h3>
                <h2 className="text-3xl font-black tracking-tight">{activeStep.title}</h2>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setCurrentSequenceIndex(0)} className="p-3 bg-white/5 hover:bg-white/10 rounded-xl"><RotateCcw size={18} /></button>
                <button onClick={() => setIsPlaying(!isPlaying)} className="p-3 bg-white/5 hover:bg-white/10 rounded-xl">
                  {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                </button>
              </div>
            </div>

            <p className="text-zinc-400 text-lg font-medium leading-relaxed italic pl-4 border-l-2 border-emerald-500/50">
                "{activeStep.description}"
            </p>

            <div className="mt-8 flex gap-2 h-1.5">
              {data.steps.map((_, i) => (
                <div key={i} className={`flex-1 rounded-full transition-all duration-700 ${i === currentSequenceIndex ? 'bg-emerald-400' : 'bg-white/10'}`}></div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-6 px-8 py-4 bg-black/40 rounded-full border border-white/5 backdrop-blur-xl">
            <div className="flex items-center gap-2 text-[10px] font-black text-white/40 uppercase tracking-widest">
              <Zap size={12} className="text-yellow-500" /> Kinetic Analysis v5.0
            </div>
          </div>
        </div>
      </div>
      
      {/* Background Visual Effects */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--color-primary)_0%,_transparent_70%)] opacity-30"></div>
        <div className="sub-pixel-mesh"></div>
      </div>
    </div>
  );
};
