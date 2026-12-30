import { HeroGlobe } from "@/components/hero-globe"

// Decorative hero scene: glyph ring, cloaked figure, and a live globe.
// Everything is tinted from --primary, so it follows the accent picker.
// Coordinates are in a 900×1117 box; percentages below map onto it.
export function HeroArt() {
  return (
    <div aria-hidden="true" className="hero-art">
      <div className="hero-art-glow" />
      <div className="hero-art-ring" />

      <svg viewBox="0 0 900 1117" className="absolute inset-0 h-full w-full" fill="none">
        <defs>
          <linearGradient id="ha-cloak" x1="560" y1="600" x2="900" y2="760" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="var(--ha-lit)" />
            <stop offset="0.35" stopColor="var(--ha-mid)" />
            <stop offset="1" stopColor="var(--ha-dark)" />
          </linearGradient>
          <linearGradient id="ha-hood" x1="590" y1="420" x2="880" y2="330" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="var(--ha-lit)" />
            <stop offset="0.4" stopColor="var(--ha-mid)" />
            <stop offset="1" stopColor="var(--ha-dark)" />
          </linearGradient>
          <linearGradient id="ha-sleeve" x1="600" y1="720" x2="800" y2="960" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="var(--ha-lit)" />
            <stop offset="0.45" stopColor="var(--ha-mid)" />
            <stop offset="1" stopColor="var(--ha-dark)" />
          </linearGradient>
          <radialGradient id="ha-hand" cx="512" cy="660" r="130" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="var(--primary)" />
            <stop offset="0.45" stopColor="var(--ha-lit)" />
            <stop offset="1" stopColor="var(--ha-dark)" />
          </radialGradient>
          <filter id="ha-soft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <filter id="ha-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id="ha-cloak-clip">
            <path d="M735 575C690 640 668 720 654 820C640 930 612 1030 588 1117H900V540Z" />
          </clipPath>
          <clipPath id="ha-sleeve-clip">
            <path d="M812 640C770 740 710 782 596 730C574 752 556 784 552 812C592 900 668 968 768 966C850 956 896 860 900 740V640Z" />
          </clipPath>
          <clipPath id="ha-hood-clip">
            <path d="M900 262C862 214 812 186 768 180C704 208 630 270 598 346C582 396 588 440 606 484C630 536 672 582 735 606L900 640Z" />
          </clipPath>
        </defs>

        {/* Cloak */}
        <path d="M735 575C690 640 668 720 654 820C640 930 612 1030 588 1117H900V540Z" fill="url(#ha-cloak)" />
        <g clipPath="url(#ha-cloak-clip)" filter="url(#ha-soft)">
          <path d="M700 900C690 980 668 1050 650 1130" stroke="var(--primary)" strokeOpacity="0.35" strokeWidth="12" />
          <path d="M770 960C768 1020 752 1080 742 1130" stroke="#000" strokeOpacity="0.8" strokeWidth="34" />
          <path d="M822 940C824 1010 812 1070 806 1130" stroke="var(--primary)" strokeOpacity="0.22" strokeWidth="12" />
          <path d="M876 900C880 1000 872 1070 868 1130" stroke="#000" strokeOpacity="0.8" strokeWidth="30" />
        </g>
        <path d="M654 820C640 930 612 1030 588 1117" stroke="var(--primary)" strokeOpacity="0.8" strokeWidth="2" />

        {/* Hood */}
        <path d="M900 262C862 214 812 186 768 180C704 208 630 270 598 346C582 396 588 440 606 484C630 536 672 582 735 606L900 640Z" fill="url(#ha-hood)" />
        <g clipPath="url(#ha-hood-clip)" filter="url(#ha-soft)">
          <path d="M752 200C742 330 772 470 764 610" stroke="#000" strokeOpacity="0.75" strokeWidth="38" />
          <path d="M772 196C790 320 822 460 812 620" stroke="var(--primary)" strokeOpacity="0.22" strokeWidth="14" />
          <path d="M790 200C850 320 880 460 872 630" stroke="#000" strokeOpacity="0.7" strokeWidth="34" />
        </g>
        <path d="M735 598C672 574 632 528 612 474C598 432 598 392 612 362C624 338 646 322 672 314C708 384 730 486 735 598Z" fill="#010401" />
        <path d="M735 598C672 574 632 528 612 474C598 432 598 392 612 362C624 338 646 322 672 314" stroke="var(--primary)" strokeWidth="3" filter="url(#ha-glow)" />
        <path d="M900 262C862 214 812 186 768 180C704 208 630 270 598 346C588 378 587 402 591 428" stroke="var(--primary)" strokeOpacity="0.75" strokeWidth="2" />
        <path d="M628 448L650 455" stroke="var(--primary)" strokeWidth="4" strokeLinecap="round" filter="url(#ha-glow)" />

        {/* Crisp fold edges over the soft shading */}
        <g stroke="var(--primary)" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round">
          <path d="M768 180C722 240 690 276 672 314" />
          <path d="M768 180C770 330 800 470 790 618" />
          <path d="M768 180C826 300 858 450 850 634" />
          <path d="M735 606C780 632 840 646 900 640" />
          <path d="M694 916C680 990 662 1056 646 1117" />
          <path d="M800 968C802 1020 794 1070 786 1117" />
          <path d="M604 790C690 846 786 818 846 706" />
          <path d="M622 868C704 924 812 896 878 796" />
        </g>

        {/* Hand, then the sleeve that covers the wrist */}
        <g fill="url(#ha-hand)" stroke="var(--primary)" strokeOpacity="0.7" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M586 742C602 716 606 690 602 664C600 648 616 646 620 662C628 698 620 736 604 764Z" />
          <path d="M600 742C576 722 556 712 534 708C492 702 452 684 424 646C414 634 402 642 408 656C424 698 462 732 506 748C530 758 548 782 566 806Z" />
          <path d="M548 730C508 728 466 712 436 680C426 670 416 678 422 690C444 730 486 756 528 764Z" />
          <path d="M560 752C524 756 488 746 460 722C450 714 442 724 450 734C474 766 512 786 552 788Z" />
        </g>
        <path d="M812 640C770 740 710 782 596 730C574 752 556 784 552 812C592 900 668 968 768 966C850 956 896 860 900 740V640Z" fill="url(#ha-sleeve)" />
        <g clipPath="url(#ha-sleeve-clip)" filter="url(#ha-soft)">
          <path d="M620 770C700 830 790 800 850 690" stroke="#000" strokeOpacity="0.75" strokeWidth="26" />
          <path d="M600 810C690 890 800 870 880 760" stroke="var(--primary)" strokeOpacity="0.28" strokeWidth="12" />
          <path d="M610 860C700 940 820 920 900 830" stroke="#000" strokeOpacity="0.7" strokeWidth="24" />
        </g>
        <path d="M812 640C770 740 710 782 596 730C574 752 556 784 552 812C592 900 668 968 768 966" stroke="var(--primary)" strokeOpacity="0.8" strokeWidth="2" />
      </svg>

      <div className="hero-art-globe">
        <HeroGlobe className="h-full w-full rounded-full" />
      </div>
    </div>
  )
}
