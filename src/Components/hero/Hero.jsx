import "./hero.scss";
import { motion } from "framer-motion";
import madhav_resume from "/madhav_resume.pdf";
import GoKartCanvas from "./GoKartCanvas";

const textVariants = {
  initial: {
    x: -500,
    opacity: 0,
  },
  animate: {
    x: 0,
    opacity: 1,
    transition: {
      duration: 1,
      staggerChildren: 0.1,
    },
  },
  scrollButton: {
    opacity: 0,
    y: 10,
    transition: {
      duration: 2,
      repeat: Infinity,
    },
  },
};
const sliderVariants = {
  initial: {
    x: 0,
    y: 0,
  },
  animate: {
    x: "-500%",
    transition: {
      repeat: Infinity,
      repeatType: "mirror",
      duration: 20,
    },
  },
};

const Hero = () => {
  return (
    <div className="hero">
      <div className="wrapper">
        <motion.div
          className="textContainer"
          variants={textVariants}
          initial="initial"
          animate="animate"
        >
          <motion.h2 variants={textVariants}>MADHAV KALRA</motion.h2>
          <motion.h1 variants={textVariants}>
            Agentic AI Developer
          </motion.h1>
          <motion.div variants={textVariants} className="buttons">
            <a href='#Portfolio'>
              <motion.button variants={textVariants}>
                View My Work
              </motion.button>
            </a>
            <a href={madhav_resume} download="Madhav_Resume" rel="noopener noreferrer" target='_blank'>
              <motion.button variants={textVariants}>
                Download CV
              </motion.button>
            </a>
            <a href='#Contact'>
              <motion.button variants={textVariants}>
                Contact Me
              </motion.button>
            </a>
          </motion.div>
          <motion.img
            variants={textVariants}
            animate="scrollButton"
            src="/scroll.png"
            alt=""
          />
        </motion.div>
      </div>
      <motion.div
        className="slidingTextContainer"
        variants={sliderVariants}
        initial="initial"
        animate="animate"
      >
        <img src="/python.png" alt="" height={100} /> <span>Python</span>
        <img src="/react.png" alt="" height={100} /> <span>React</span>
        <img src="/js.png" alt="" height={100} /> <span >JavaScript</span>
        <img src="/java.png" alt="" height={100} /> <span >Java</span>
        <img src="/github.png" alt="" height={100} /> <span>GitHub</span>
      </motion.div>
      <div className="imageContainer">
        <GoKartCanvas />
      </div>
    </div>
  );
};

export default Hero;
