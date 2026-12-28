export const toast = {
  success: (msg: string) => {
    try {
      // try to use sonner or toast library if injected
      // fallback to console
      // eslint-disable-next-line no-console
      console.log('SUCCESS:', msg);
      // minimal UI fallback
      // window.alert(msg);
    } catch (e) {}
  },
  error: (msg: string) => {
    try {
      // eslint-disable-next-line no-console
      console.error('ERROR:', msg);
    } catch (e) {}
  },
  info: (msg: string) => {
    try {
      // eslint-disable-next-line no-console
      console.info('INFO:', msg);
    } catch (e) {}
  },
};

export default toast;
