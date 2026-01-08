import React, { useState, useEffect, useRef } from 'react';

// Utility for creating grid lines
const range = (start, end) => Array.from({ length: end - start + 1 }, (_, i) => start + i);

const App = () => {
  const [matrix, setMatrix] = useState({ a11: 1, a12: 0, a21: 0, a22: 1 });
  const [targetMatrix, setTargetMatrix] = useState({ a11: 2, a12: 1, a21: -1, a22: 1 });
  const [t, setT] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  // Animation loop
  useEffect(() => {
    if (!isAnimating) return;
    let startTime = null;
    const duration = 2000; // ms

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const progressRatio = Math.min(progress / duration, 1);

      // Easing: cubic-bezier ish (ease-out-quint)
      const eased = 1 - Math.pow(1 - progressRatio, 5);

      setT(eased);

      if (progress < duration) {
        requestAnimationFrame(step);
      } else {
        setIsAnimating(false);
      }
    };

    requestAnimationFrame(step);
  }, [isAnimating]);

  const handleStart = () => {
    setT(0);
    setIsAnimating(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setTargetMatrix(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
  };

  // Current basis vectors
  // lerp(start, end, t) = start + (end - start) * t
  // default e1: (1, 0), e2: (0, 1)
  const currentA11 = 1 + (targetMatrix.a11 - 1) * t;
  const currentA21 = 0 + (targetMatrix.a21 - 0) * t;
  const currentA12 = 0 + (targetMatrix.a12 - 0) * t;
  const currentA22 = 1 + (targetMatrix.a22 - 1) * t;

  // Visualization settings
  const gridSize = 10;
  const scale = 30; // pixels per unit
  const width = 600;
  const height = 600;
  const originX = width / 2;
  const originY = height / 2;

  // Convert logical coordinates to SVG coordinates
  // SVG Y is down, logical Y is up.
  const toSvg = (x, y) => ({
    x: originX + x * scale,
    y: originY - y * scale
  });

  return (
    <div className="min-h-screen bg-base-300 flex flex-col items-center justify-center p-8 font-sans text-base-content">
      <div className="card w-full max-w-4xl bg-base-100 shadow-2xl overflow-hidden rounded-3xl">
        <div className="card-body p-0 flex flex-col md:flex-row">

          {/* Visualization Area */}
          <div className="relative w-full md:w-2/3 bg-slate-900 overflow-hidden flex items-center justify-center border-b md:border-b-0 md:border-r border-base-300">
            <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="w-full h-auto select-none">
              <defs>
                <marker id="arrow-red" markerWidth="5" markerHeight="5" refX="4" refY="1.5" orient="auto" markerUnits="strokeWidth">
                  <path d="M0,0 L0,3 L4,1.5 z" fill="#f87171" />
                </marker>
                <marker id="arrow-blue" markerWidth="5" markerHeight="5" refX="4" refY="1.5" orient="auto" markerUnits="strokeWidth">
                  <path d="M0,0 L0,3 L4,1.5 z" fill="#60a5fa" />
                </marker>
              </defs>

              {/* Grid Lines */}
              <g className="opacity-40">
                {range(-gridSize, gridSize).map(i => {
                  // Transformation applied to each grid line
                  // Vertical line at x = i: points are p = i*e1 + y*e2
                  // We draw a line from y=-gridSize to y=gridSize

                  // Transformed endpoints
                  // Start: (x=i, y=-gridSize) -> i*v1 + (-gridSize)*v2
                  const x1 = i * currentA11 + (-gridSize) * currentA12;
                  const y1 = i * currentA21 + (-gridSize) * currentA22;

                  const x2 = i * currentA11 + (gridSize) * currentA12;
                  const y2 = i * currentA21 + (gridSize) * currentA22;

                  const p1 = toSvg(x1, y1);
                  const p2 = toSvg(x2, y2);

                  return (
                    <line
                      key={`v-${i}`}
                      x1={p1.x} y1={p1.y}
                      x2={p2.x} y2={p2.y}
                      stroke={i === 0 ? "white" : "#4b5563"}
                      strokeWidth={i === 0 ? 2 : 1}
                    />
                  );
                })}

                {range(-gridSize, gridSize).map(i => {
                  // Horizontal line at y = i: points are p = x*e1 + i*e2

                  // Start: (x=-gridSize, y=i)
                  const x1 = (-gridSize) * currentA11 + i * currentA12;
                  const y1 = (-gridSize) * currentA21 + i * currentA22;

                  const x2 = (gridSize) * currentA11 + i * currentA12;
                  const y2 = (gridSize) * currentA21 + i * currentA22;

                  const p1 = toSvg(x1, y1);
                  const p2 = toSvg(x2, y2);

                  return (
                    <line
                      key={`h-${i}`}
                      x1={p1.x} y1={p1.y}
                      x2={p2.x} y2={p2.y}
                      stroke={i === 0 ? "white" : "#4b5563"}
                      strokeWidth={i === 0 ? 2 : 1}
                    />
                  );
                })}
              </g>

              {/* Basis Vectors */}
              <g strokeWidth="4">
                {/* Vector 1 (Red) - Image of e_x */}
                {(() => {
                  const dest = toSvg(currentA11, currentA21);
                  const origin = toSvg(0, 0);
                  return (
                    <line
                      x1={origin.x} y1={origin.y} x2={dest.x} y2={dest.y}
                      stroke="#f87171"
                      markerEnd="url(#arrow-red)"
                    />
                  );
                })()}

                {/* Vector 2 (Blue) - Image of e_y */}
                {(() => {
                  const dest = toSvg(currentA12, currentA22);
                  const origin = toSvg(0, 0);
                  return (
                    <line
                      x1={origin.x} y1={origin.y} x2={dest.x} y2={dest.y}
                      stroke="#60a5fa"
                      markerEnd="url(#arrow-blue)"
                    />
                  );
                })()}
              </g>

              {/* Dot at origin */}
              <circle cx={originX} cy={originY} r="4" fill="white" />

            </svg>

            {/* Overlay Title */}
            <div className="absolute top-4 left-4 text-white/50 text-sm font-mono pointer-events-none">
              Linear Transformation View
            </div>
          </div>

          {/* Controls Area */}
          <div className="w-full md:w-1/3 p-8 flex flex-col justify-center gap-8 bg-base-100">
            <div>
              <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary mb-2">
                Linear Visualizer
              </h1>
              <p className="text-sm opacity-70">
                2次元線形変換シュミレーター。<br />
                変換行列を入力して、空間の歪みを確認しましょう。
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <label className="label">
                <span className="label-text font-bold text-lg">変換行列 A</span>
              </label>

              <div className="flex items-center gap-2 justify-center bg-base-200 p-6 rounded-xl border border-base-300 relative">
                {/* Matrix Brackets */}
                <div className="absolute left-4 top-4 bottom-4 w-4 border-l-2 border-t-2 border-b-2 border-base-content opacity-30 rounded-l-lg"></div>
                <div className="absolute right-4 top-4 bottom-4 w-4 border-r-2 border-t-2 border-b-2 border-base-content opacity-30 rounded-r-lg"></div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-control">
                    <input
                      type="number"
                      name="a11"
                      step="0.1"
                      value={targetMatrix.a11}
                      onChange={handleInputChange}
                      className="input input-sm input-bordered w-20 text-center font-mono focus:input-primary"
                    />
                  </div>
                  <div className="form-control">
                    <input
                      type="number"
                      name="a12"
                      step="0.1"
                      value={targetMatrix.a12}
                      onChange={handleInputChange}
                      className="input input-sm input-bordered w-20 text-center font-mono focus:input-primary"
                    />
                  </div>
                  <div className="form-control">
                    <input
                      type="number"
                      name="a21"
                      step="0.1"
                      value={targetMatrix.a21}
                      onChange={handleInputChange}
                      className="input input-sm input-bordered w-20 text-center font-mono focus:input-primary"
                    />
                  </div>
                  <div className="form-control">
                    <input
                      type="number"
                      name="a22"
                      step="0.1"
                      value={targetMatrix.a22}
                      onChange={handleInputChange}
                      className="input input-sm input-bordered w-20 text-center font-mono focus:input-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="text-xs text-center opacity-50 font-mono mt-1">
                A = [[a11, a12], [a21, a22]]
              </div>
            </div>

            <div className="mt-4">
              <button
                onClick={handleStart}
                disabled={isAnimating}
                className="btn btn-primary w-full btn-lg shadow-lg hover:shadow-primary/50 transition-all duration-300"
              >
                {isAnimating ?
                  <span className="loading loading-spinner"></span> :
                  "アニメーション開始"
                }
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;
