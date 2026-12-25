import PropTypes from "prop-types";
import LanguageProvider from "./i18n/LanguageProvider";
import { useGlide } from "./lib/glide";
import Nav from "./components/sections/Nav";
import Hero from "./components/sections/Hero";
import Work from "./components/sections/Work";
import About from "./components/sections/About";
import Process from "./components/sections/Process";
import Contact from "./components/sections/Contact";
import Footer from "./components/sections/Footer";

/** `lang` comes from the address: "/" is English, "/pt/" is Portuguese. */
const App = ({ lang }) => {
  useGlide();

  return (
    <LanguageProvider lang={lang}>
      <Nav />
      <main>
        <Hero />
        <Work />
        <About />
        <Process />
        <Contact />
      </main>
      <Footer />
    </LanguageProvider>
  );
};

App.propTypes = {
  lang: PropTypes.string.isRequired,
};

export default App;
