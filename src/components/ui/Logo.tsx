type LogoProps = {
  light?: boolean; // true = teks putih (dipakai di footer gelap)
  transparent?: boolean; // true = logo tanpa latar putih
};

// Logo UKS + tulisan "UKS"
export default function Logo({ light = false, transparent = false }: LogoProps) {
  return (
    <div className={`logo-lockup ${light ? "light" : ""}`}>
      <img
        src={transparent ? "/assets/uks-logo-transparent.png" : "/assets/uks-logo.jpg"}
        alt="Logo UKS"
      />
      <span>UKS</span>
    </div>
  );
}
