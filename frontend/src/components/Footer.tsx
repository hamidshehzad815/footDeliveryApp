import React from "react";

const Footer: React.FC = () => {
  return (
    <footer
      style={{
        backgroundColor: "#333",
        color: "white",
        textAlign: "center",
        padding: "2rem 0",
        marginTop: "auto",
      }}
    >
      <div className="container">
        <p>&copy; 2024 FoodDelivery. All rights reserved.</p>
        <p>Made with ❤️ using MERN Stack</p>
      </div>
    </footer>
  );
};

export default Footer;
