import SectionLink from "@/components/SectionLink";
import Image from "next/image";

export default function Logo() {
  return (
    <SectionLink
      className="brand"
      section="home"
      aria-label="NoDak Solutions home"
    >
      <Image
        src="/nodak-solutions-logo.svg"
        alt="NoDak Solutions"
        width={688}
        height={208}
        unoptimized
        loading="eager"
      />
    </SectionLink>
  );
}
