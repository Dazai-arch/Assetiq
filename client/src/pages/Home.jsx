import { Icon, Brand } from '../Icons.jsx';

const FEATURES = [
  ['user', 'One owner per device', 'Assign a laptop or phone and it cannot be handed to two people.'],
  ['clock', 'Full history', 'See who had each asset, and when it came back.'],
  ['search', 'Found in seconds', 'Search by name, then filter by category or status.'],
];
const SAMPLES = [['MacBook Air', 'Assigned', 'Priya, Design'], ['Dell Monitor', 'Available', 'In store room'], ['iPhone 14', 'Maintenance', 'Screen repair']];

export default function Home({ go, toggle }) {
  return (
    <div className="home">
      <header>
        <Brand />
        <span className="spacer" />
        {toggle}
        <button className="ghost" onClick={() => go('login')}>Log in</button>
        <button onClick={() => go('register')}>Sign up</button>
      </header>
      <section className="hero">
        <div className="rise">
          <h1>Every device, every owner, one clear view</h1>
          <p>Track your company’s IT equipment from the day it arrives to the day it retires.</p>
          <button className="big" onClick={() => go('register')}>Create free account</button>
          <button className="big ghost" onClick={() => go('login')}>Log in</button>
        </div>
        <div className="stage" aria-label="Sample assets">
          {SAMPLES.map(([name, status, note]) => (
            <div className="float" key={name}>
              <b><Icon name="box" /></b>
              <div><strong>{name}</strong><small>{note}</small></div>
              <em className={status}>{status}</em>
            </div>
          ))}
        </div>
      </section>
      <section className="features">
        {FEATURES.map(([icon, title, body]) => (
          <div className="box" key={title}><b><Icon name={icon} size={24} /></b><h3>{title}</h3><p>{body}</p></div>
        ))}
      </section>
      <footer>AssetIQ Lite, an IT asset tracker built with the MERN stack</footer>
    </div>
  );
}
