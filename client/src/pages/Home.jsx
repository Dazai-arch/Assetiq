const FEATURES = [
  ['Assign with a record', 'See who has each device now and who had it before.'],
  ['Spot what needs work', 'Status counts show what is free, in use or under repair.'],
  ['Find it fast', 'Search by name and filter by category or status.'],
];

export default function Home({ go, toggle }) {
  return (
    <div className="home">
      <header>
        <strong className="brand">AssetIQ</strong>
        <span className="spacer" />
        {toggle}
        <button className="ghost" onClick={() => go('login')}>Log in</button>
      </header>
      <section className="hero">
        <div>
          <h1>Know who has every laptop, monitor and phone</h1>
          <p>AssetIQ keeps your IT equipment, its status and its assignment history in one place.</p>
          <button onClick={() => go('register')}>Create account</button>
        </div>
        <div className="tag" aria-label="Sample asset tag">
          <span>Sample asset tag</span>
          <h2>AST-001</h2>
          <p>Dell Latitude 5420</p>
          <p>Assigned to Alok, IT</p>
          <div className="barcode" />
        </div>
      </section>
      <section className="features">
        {FEATURES.map(([title, body]) => <div key={title}><h3>{title}</h3><p>{body}</p></div>)}
      </section>
    </div>
  );
}
