export const cover = '/images/villa-v20.jpg';
export const imageError = (e) => {
  if (!e.currentTarget.src.endsWith(cover)) e.currentTarget.src = cover;
};
