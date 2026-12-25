import { useLanguage } from "../../i18n/useLanguage";
import "../../styles/route.css";
import "../../styles/process.css";

/** The route once more, with a stop for every step of a project. */
const Process = () => {
  const { t } = useLanguage();
  const { process } = t;

  return (
    <section id="process" className="process">
      <div className="wrap">
        <header>
          <h2>{process.title}</h2>
          <p className="lede">{process.lede}</p>
        </header>
        <ol>
          {process.steps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default Process;
