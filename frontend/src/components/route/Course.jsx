import { useRef } from "react";
import PropTypes from "prop-types";
import { useLanguage } from "../../i18n/useLanguage";
import { PROJECTS } from "../../content/projects";
import { useAmbient } from "../../lib/ambient";
import "../../styles/route.css";

/**
 * The route where it passes a project: it comes in from the one before, stops
 * here, and goes on to the next. The names at both ends lead there.
 */
const Course = ({ at }) => {
  const { t } = useLanguage();
  const ref = useRef(null);
  useAmbient(ref);
  const i = PROJECTS.findIndex((p) => p.id === at);
  const before = PROJECTS[i - 1];
  const after = PROJECTS[i + 1];

  return (
    <div className="course" ref={ref}>
      <div className="course-line" aria-hidden="true">
        <span className={`line line-${before?.line ?? "road"}`} />
        <span className={`line line-${PROJECTS[i].line}`}>
          <span className="dot" />
        </span>
        <span className={`line line-${after?.line ?? "road"}`} />
      </div>
      <p className="course-names">
        {before && (
          <a href={`#${before.id}`}>
            <span className="vh">{t.work.course.before}: </span>
            {before.title}
          </a>
        )}
        <a href={after ? `#${after.id}` : "#about"} className="course-next">
          {after && <span className="vh">{t.work.course.after}: </span>}
          {after ? after.title : t.nav.about}
        </a>
      </p>
    </div>
  );
};

Course.propTypes = { at: PropTypes.string.isRequired };

export default Course;
