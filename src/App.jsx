function App() {
  return (
    <main className="page">
      <section className="welcome-card" aria-labelledby="welcome-title">
        <span className="eyebrow">PROTOTIPO 2</span>
        <h1 id="welcome-title">Tu proyecto empieza aquí.</h1>
        <p>
          La aplicación React ya está lista. Puedes comenzar a construir tu
          experiencia desde este punto.
        </p>
        <a
          className="action-link"
          href="https://react.dev/learn"
          target="_blank"
          rel="noreferrer"
        >
          Explorar React <span aria-hidden="true">↗</span>
        </a>
      </section>
    </main>
  );
}

export default App;
