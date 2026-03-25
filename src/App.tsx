import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, SkipForward, Volume2, VolumeX, Terminal } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 120;

const TRACKS = [
  { id: 1, title: "AI_GEN_01: NEURAL_DRIFT", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 2, title: "AI_GEN_02: SYNTHETIC_PULSE", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: 3, title: "AI_GEN_03: VOID_RESONANCE", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" }
];

export default function App() {
  // Game State
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 15, y: 5 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isGameRunning, setIsGameRunning] = useState(false);

  // Audio State
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Refs for game loop to avoid dependency issues
  const snakeRef = useRef(snake);
  const directionRef = useRef(direction);
  const foodRef = useRef(food);
  const isGameRunningRef = useRef(isGameRunning);

  useEffect(() => { snakeRef.current = snake; }, [snake]);
  useEffect(() => { directionRef.current = direction; }, [direction]);
  useEffect(() => { foodRef.current = food; }, [food]);
  useEffect(() => { isGameRunningRef.current = isGameRunning; }, [isGameRunning]);

  const spawnFood = useCallback(() => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      // eslint-disable-next-line no-loop-func
      if (!snakeRef.current.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    setFood(newFood);
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsGameRunning(true);
    spawnFood();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && gameOver) {
        resetGame();
        return;
      }

      if (e.key === ' ' && !gameOver) {
        setIsGameRunning(prev => !prev);
        return;
      }

      const dir = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (dir.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (dir.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (dir.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (dir.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver]);

  useEffect(() => {
    const moveSnake = () => {
      if (!isGameRunningRef.current || gameOver) return;

      const currentSnake = [...snakeRef.current];
      const head = { ...currentSnake[0] };
      const dir = directionRef.current;

      head.x += dir.x;
      head.y += dir.y;

      // Wall collision
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        setGameOver(true);
        setIsGameRunning(false);
        return;
      }

      // Self collision
      if (currentSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
        setGameOver(true);
        setIsGameRunning(false);
        return;
      }

      currentSnake.unshift(head);

      // Food collision
      if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
        setScore(s => s + 10);
        spawnFood();
      } else {
        currentSnake.pop();
      }

      setSnake(currentSnake);
    };

    const gameLoop = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(gameLoop);
  }, [gameOver, spawnFood]);

  // Audio Controls
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const skipTrack = () => {
    setCurrentTrack((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Audio play failed:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [currentTrack, isPlaying]);

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#00FFFF] font-mono flex flex-col items-center justify-center p-4 crt-flicker relative">
      
      {/* Header */}
      <header className="w-full max-w-4xl flex justify-between items-end border-b-2 border-[#FF00FF] pb-4 mb-8 screen-tear">
        <div>
          <div className="border-dashed border-4 border-[#00FFFF] p-4 inline-block mb-3">
            <h1 className="text-5xl md:text-7xl font-display glitch tracking-widest" data-text="SNAKE_OS">SNAKE_OS</h1>
          </div>
          <p className="text-[#FF00FF] text-sm md:text-base mt-1">v2.0.4 // NEURAL LINK ACTIVE</p>
        </div>
        <div className="text-right pb-2">
          <div className="text-2xl md:text-4xl text-[#00FFFF]">SYS.SCORE: {score.toString().padStart(4, '0')}</div>
        </div>
      </header>

      <main className="w-full max-w-4xl flex flex-col md:flex-row gap-8 items-start">
        
        {/* Game Container */}
        <div className="flex-1 w-full flex flex-col items-center">
          <div className="relative border-4 border-[#00FFFF] bg-[#0a0a0a] p-1 shadow-[0_0_20px_rgba(0,255,255,0.3)]">
            <div 
              className="grid bg-[#020202]" 
              style={{ 
                gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
                width: 'min(100vw - 3rem, 400px)',
                height: 'min(100vw - 3rem, 400px)'
              }}
            >
              {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
                const x = i % GRID_SIZE;
                const y = Math.floor(i / GRID_SIZE);
                const isSnake = snake.some(s => s.x === x && s.y === y);
                const isHead = snake[0].x === x && snake[0].y === y;
                const isFood = food.x === x && food.y === y;

                return (
                  <div 
                    key={i} 
                    className={`
                      ${isHead ? 'bg-[#FF00FF] shadow-[0_0_10px_#FF00FF] z-10' : ''}
                      ${isSnake && !isHead ? 'bg-[#00FFFF] opacity-80' : ''}
                      ${isFood ? 'bg-[#FF00FF] animate-pulse shadow-[0_0_15px_#FF00FF]' : ''}
                      ${!isSnake && !isFood ? 'border-[0.5px] border-[#00FFFF]/10' : ''}
                    `}
                  />
                );
              })}
            </div>

            {/* Overlays */}
            {gameOver && (
              <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center backdrop-blur-sm z-20">
                <h2 className="text-5xl text-[#FF00FF] font-bold glitch mb-4" data-text="FATAL ERROR">FATAL ERROR</h2>
                <p className="text-xl mb-6">SYSTEM CORRUPTION DETECTED</p>
                <button 
                  onClick={resetGame}
                  className="px-6 py-3 border-2 border-[#00FFFF] text-[#00FFFF] hover:bg-[#00FFFF] hover:text-black transition-colors uppercase tracking-widest"
                >
                  [ REBOOT SEQUENCE ]
                </button>
              </div>
            )}

            {!isGameRunning && !gameOver && (
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center backdrop-blur-sm z-20">
                <Terminal className="w-12 h-12 text-[#00FFFF] mb-4 animate-pulse" />
                <button 
                  onClick={() => setIsGameRunning(true)}
                  className="px-6 py-3 border-2 border-[#FF00FF] text-[#FF00FF] hover:bg-[#FF00FF] hover:text-black transition-colors uppercase tracking-widest"
                >
                  [ INITIALIZE ]
                </button>
                <p className="mt-4 text-sm text-[#00FFFF]/70">PRESS SPACE TO START/PAUSE</p>
              </div>
            )}
          </div>
          
          <div className="mt-4 flex gap-4 text-sm text-[#00FFFF]/60">
            <span>[W,A,S,D] OR [ARROWS] TO MOVE</span>
          </div>
        </div>

        {/* Music Player Sidebar */}
        <div className="w-full md:w-80 border-2 border-[#FF00FF] bg-[#0a0a0a] p-6 shadow-[0_0_20px_rgba(255,0,255,0.2)]">
          <h3 className="text-xl border-b border-[#FF00FF]/50 pb-2 mb-4 flex items-center gap-2">
            <Volume2 className="w-5 h-5" />
            AUDIO.STREAM
          </h3>
          
          <div className="space-y-4">
            <div className="bg-[#050505] border border-[#00FFFF]/30 p-3 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-[#00FFFF]/20">
                <div className="h-full bg-[#00FFFF] animate-pulse" style={{ width: isPlaying ? '100%' : '0%', transition: 'width 10s linear infinite' }} />
              </div>
              <p className="text-xs text-[#FF00FF] mb-1">NOW PLAYING:</p>
              <p className="text-sm truncate animate-pulse">{TRACKS[currentTrack].title}</p>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button 
                onClick={togglePlay}
                className="p-3 border border-[#00FFFF] hover:bg-[#00FFFF] hover:text-black transition-colors"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              </button>
              
              <button 
                onClick={skipTrack}
                className="p-3 border border-[#00FFFF] hover:bg-[#00FFFF] hover:text-black transition-colors"
              >
                <SkipForward className="w-5 h-5" />
              </button>

              <button 
                onClick={toggleMute}
                className="p-3 border border-[#FF00FF] text-[#FF00FF] hover:bg-[#FF00FF] hover:text-black transition-colors"
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
            </div>

            <div className="pt-6">
              <p className="text-xs text-[#00FFFF]/50 mb-2">TRACKLIST_</p>
              <ul className="space-y-2 text-xs">
                {TRACKS.map((track, idx) => (
                  <li 
                    key={track.id}
                    className={`cursor-pointer transition-colors ${idx === currentTrack ? 'text-[#FF00FF]' : 'text-[#00FFFF]/60 hover:text-[#00FFFF]'}`}
                    onClick={() => {
                      setCurrentTrack(idx);
                      setIsPlaying(true);
                    }}
                  >
                    [{idx + 1}] {track.title}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <audio 
            ref={audioRef}
            src={TRACKS[currentTrack].url}
            onEnded={skipTrack}
            loop={false}
          />
        </div>
      </main>
    </div>
  );
}
