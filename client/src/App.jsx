import "./App.css";

function App() {
  return (
    <main className="homepage">
      <section className="welcome-container" aria-labelledby="welcome-title">
        <span className="brand-mark" aria-hidden="true">A</span>
        <h1 id="welcome-title">ALAKsan</h1>
        <span className="gold-rule" aria-hidden="true" />
        <p>
          Welcome to your online marketplace for discovering quality liquor
          from authorized sellers.
        </p>
      </section>
    </main>
  );
}

export default App;
