import { useLanguage } from "../../i18n/useLanguage";
import "../../styles/footer.css";

const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <small suppressHydrationWarning>© {new Date().getFullYear()} Rodrigo Loução</small>
        <a href="#top" className="link">
          {t.footer.back}
        </a>
      </div>
    </footer>
  );
};

export default Footer;
