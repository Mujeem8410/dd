const Avatar = ({ src, size = 40 }) => {
  return (
    <img
      src={
        src
          ? src
          : "https://cdn-icons-png.flaticon.com/512/149/149071.png" // default image
      }
      alt="Profile"
      className="rounded-full border object-cover"
      style={{ width: size, height: size }}
    />
  );
};

export default Avatar;
