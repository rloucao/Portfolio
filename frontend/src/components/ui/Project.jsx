import PropTypes from "prop-types";
import { useLanguage } from "../../i18n/useLanguage";
import { PROJECTS } from "../../content/projects";
import Course from "../route/Course";

/**
 * One project: its place on one side, with the working scene in it (`stage`),
 * and what it does for people on the other, in the product's own colour. The
 * engineering detail is folded into a native <details>, so it's in the page,
 * findable and usable without JavaScript.
 */
const Project = ({ id, title, stage, children }) => {
  const { t } = useLanguage();
  const project = PROJECTS.find((p) => p.id === id);
  const copy = t.work.projects[id];

  return (
    <article id={id} className={`project project-${id}`}>
      <div className="project-words">
        <h3>{title ?? project.title}</h3>
        <p className="project-headline">{copy.headline}</p>
        <p className="project-line">{copy.line}</p>
        {children}
        <p className="project-out">
          <a className="btn" href={project.url} target="_blank" rel="noopener noreferrer">
            {t.work.visit} {new URL(project.url).host}
          </a>
          {project.status === "testing" && <span>{t.work.testing}</span>}
        </p>
        <details className="notes">
          <summary>{t.work.built}</summary>
          <div className="notes-body">
            <p className="notes-tag">{copy.tag}</p>
            <p>{copy.summary}</p>
            <ul>
              {copy.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <p>
              <b>{t.work.stack}</b> {project.stack.join(", ")}
            </p>
          </div>
        </details>
      </div>
      <div className="project-stage">
        <div className="project-place">{stage}</div>
      </div>
      <Course at={id} />
    </article>
  );
};

Project.propTypes = {
  id: PropTypes.string.isRequired,
  title: PropTypes.node,
  stage: PropTypes.node.isRequired,
  children: PropTypes.node,
};

export default Project;
