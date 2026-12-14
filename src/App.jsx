import AnimasiSaya from './AnimasiSaya';

function App() {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        pointerEvents: 'none',
      }}
    >
      <AnimasiSaya />
    </div>
  );
}

export default App;