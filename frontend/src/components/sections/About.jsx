import PropTypes from "prop-types";
import { useLanguage } from "../../i18n/useLanguage";
import { LINKS } from "../../content/projects";
import photo from "../../assets/places/rodrigo-900.webp";
import photoSmall from "../../assets/places/rodrigo-600.webp";
import "../../styles/route.css";
import "../../styles/about.css";

const Period = ({ items, title }) => (
  <div>
    <h3>{title}</h3>
    <ul className="record">
      {items.map(({ role, degree, org, period, text }) => (
        <li key={(role ?? degree) + org}>
          <h4>{role ?? degree}</h4>
          <p>
            {org}, <span className="record-period">{period}</span>
          </p>
          {text && <p className="record-text">{text}</p>}
        </li>
      ))}
    </ul>
  </div>
);

Period.propTypes = { items: PropTypes.array.isRequired, title: PropTypes.string.isRequired };

const About = () => {
  const { t } = useLanguage();
  const { about, experience, hero } = t;

  return (
    <section id="about" className="about">
      <div className="wrap about-top">
        <div className="about-words">
          <h2>{about.title}</h2>
          <p className="lede">{about.lead}</p>
          {about.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p>
            <a className="link" href={LINKS.strava} target="_blank" rel="noopener noreferrer">
              {about.strava}
            </a>
          </p>
        </div>
        <img
          className="about-photo"
          src={photo}
          srcSet={`${photoSmall} 600w, ${photo} 900w`}
          sizes="(max-width: 899px) 100vw, 40vw"
          alt={hero.photoAlt}
          width="900"
          height="1200"
          loading="lazy"
          decoding="async"
        />
      </div>

      {/* The three disciplines, on the one line they share. */}
      <div className="wrap tools">
        <h3>{about.skillsTitle}</h3>
        <ul>
          {about.skills.map(({ line, as, groups }) => (
            <li key={line} className={`tools-${line}`}>
              <span className={`line line-${line}`} aria-hidden="true" />
              <p>{as}</p>
              <dl>
                {groups.map(({ group, items }) => (
                  <div key={group}>
                    <dt>{group}</dt>
                    <dd>{items.join(", ")}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </div>

      <div className="wrap path-so-far">
        <h2>{experience.title}</h2>
        <Period title={experience.workLabel} items={experience.jobs} />
        <Period title={experience.eduLabel} items={experience.education} />
      </div>
    </section>
  );
};

export default About;
