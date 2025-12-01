import { motion } from 'framer-motion';

const Footer = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1, duration: 0.5 }}
      className="absolute bottom-0 left-0 right-0 w-full text-center py-3 sm:py-4 text-xs sm:text-sm text-gray-400 z-10 bg-black/20 backdrop-blur-sm"
    >
      <div className="px-4">
        © {new Date().getFullYear()} Shove EV Tool — Dudzera, Masson e Jully.
      </div>
    </motion.div>
  );
};

export default Footer;

