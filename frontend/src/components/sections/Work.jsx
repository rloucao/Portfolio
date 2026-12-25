import { useLanguage } from "../../i18n/useLanguage";
import BarberScene from "../scenes/BarberScene";
import BeachScene from "../scenes/BeachScene";
import GardenScene from "../scenes/GardenScene";
import HoppinScene from "../scenes/HoppinScene";
import "../../styles/work.css";
import "../../styles/scenes.css";

const Work = () => {
  const { t } = useLanguage();

  return (
    <section id="work" aria-labelledby="work-title">
      <header className="wrap work-intro">
        <h2 id="work-title">{t.work.title}</h2>
        <p>{t.work.lede}</p>
      </header>
      <BarberScene />
      <BeachScene />
      <GardenScene />
      <HoppinScene />
    </section>
  );
};

export default Work;
