import { siteConfig } from '../../config/site';
import { CircuitLines } from './CircuitLines';
import { GlitchWord } from './GlitchWord';

export function Hero() {
  return (
    <div className="hero" id="home">
      <CircuitLines />
      <GlitchWord />
      <p className="hero-tagline">{siteConfig.tagline}</p>
    </div>
  );
}
