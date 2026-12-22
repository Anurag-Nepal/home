import Icon from './Icon';

export default function Footer() {
  return (
    <footer className="wrap footer">
      <ul className="socials">
        <li><a href="mailto:anuragnepal2062@gmail.com"><Icon name="mail" label="Email" /></a></li>
        <li><a href="https://github.com/Anurag-Nepal" target="_blank" rel="noopener me"><Icon name="github" label="GitHub" /></a></li>
        <li><a href="https://www.linkedin.com/in/anurag-nepal/" target="_blank" rel="noopener me"><Icon name="linkedin" label="LinkedIn" /></a></li>
        <li><a href="/feed.xml"><Icon name="rss" label="RSS feed" /></a></li>
      </ul>
    </footer>
  );
}
