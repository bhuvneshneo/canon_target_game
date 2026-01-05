import { useEffect, useRef } from "react";
import { CreateJSRenderer } from "./canvas/CreateJSRenderer";

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<CreateJSRenderer | null>(null);

  useEffect(() => {
    rendererRef.current = new CreateJSRenderer(
      canvasRef.current!
    );
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    rendererRef.current?.rotateCannon(x, y);
  };

  const handleClick = () => {
    rendererRef.current?.shoot();
  };

  return (
    <canvas
      ref={canvasRef}
      width={1200}
      height={1000}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      style={{ border: "1px solid #ccc" }}
    />
  );
}

export default App;
