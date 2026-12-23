import Icon from './Icon';

export default function Footer() {
  return (
    <footer className="wrap footer">
      <p><strong>Anurag Nepal</strong> Java and Spring Boot developer in Kathmandu</p>
      <ul>
        <li><a href="mailto:anuragnepal2062@gmail.com"><Icon name="mail" />anuragnepal2062@gmail.com</a></li>
        <li><a href="https://github.com/Anurag-Nepal" target="_blank" rel="noopener me"><Icon name="github" />GitHub</a></li>
        <li><a href="https://www.linkedin.com/in/anurag-nepal/" target="_blank" rel="noopener me"><Icon name="linkedin" />LinkedIn</a></li>
        <li><a href="/feed.xml"><Icon name="rss" />RSS</a></li>
        <li><a href="/hire-spring-boot-developer/">How hiring works</a></li>
      </ul>
    </footer>
  );
}
