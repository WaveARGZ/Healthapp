import type { Avatar, Stage } from "@/lib/avatar";

// The change between two outfits can be as small as a wristwatch. Show
// the equipment by itself in small thumbnails and on milestone receipts.
type Item = Stage["id"];

function Stitch({ x, y, color = "var(--patch)" }: { x: number; y: number; color?: string }) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      d="M0 12L5 0H11Q17 1 13 6Q16 12 8 12H5L6 9H9L10 7H7L8 5H11L11 3H8L4 12Z"
      fill={color}
    />
  );
}

function Jacket({ hood }: { hood: boolean }) {
  return (
    <g>
      {hood && (
        <>
          <path d="M24 27Q17 5 40 5Q63 5 56 27Z" fill="var(--cloth-deep)" />
          <path d="M29 23Q26 11 40 11Q54 11 51 23Z" fill="var(--pack-strap)" />
        </>
      )}
      <path
        d="M30 19L30 14H50V19Q64 24 66 34L73 64L62 67L54 39L57 72H23L25 39L18 67L7 64L14 34Q16 24 30 19Z"
        fill="var(--cloth)"
      />
      <path d="M29 13L40 16L51 13V21L40 26L29 21Z" fill="var(--cloth-deep)" />
      <path
        d="M14 34L26 30L21 50L18 67L7 64L10 54L12 60L20 37ZM54 36L56 29L63 62L72 59L73 64L62 67ZM23 62L56 65L57 72H23Z"
        fill="var(--cloth-deep)"
      />
      {hood ? (
        <>
          <path d="M21 24L29 20L40 25L51 20L59 24L54 40L40 45L25 40Z" fill="var(--light-stitch)" />
          <path
            d="M14 32L20 23L25 35L23 42L12 39ZM55 35L60 23L66 32L68 39L57 42Z"
            fill="var(--cloth-light)"
          />
          <Stitch x={45} y={28} color="var(--cloth-deep)" />
        </>
      ) : (
        <>
          <path
            d="M15 31L25 35M12 39L23 43M55 35L65 31M57 43L68 39"
            stroke="var(--patch)"
            strokeWidth="3.5"
          />
          <Stitch x={45} y={28} />
        </>
      )}
      <path d="M40 17V72M32 52L27 61M48 52L53 61" stroke="var(--pack-strap)" strokeWidth="2.5" />
      <path d="M37 21V29" stroke="var(--brass)" strokeWidth="3" />
    </g>
  );
}

function ItemDrawing({ id }: { id: Item }) {
  switch (id) {
    case "tee":
      return (
        <g>
          <path
            d="M29 12Q40 19 51 12L64 16L76 36L61 43L56 35L58 68H22L24 35L19 43L4 36L16 16Z"
            fill="var(--cloth)"
          />
          <path
            d="M29 12Q40 19 51 12Q48 26 40 26Q32 26 29 12ZM22 68L24 35L29 31L27 59L57 63L58 68Z"
            fill="var(--cloth-deep)"
          />
          <path d="M22 38H57V44H22ZM22 47H57V50H22Z" fill="var(--patch)" />
          <path d="M4 36L19 43L21 39L7 32ZM59 39L61 43L76 36L73 32Z" fill="var(--cloth-light)" />
        </g>
      );
    case "watch":
      return (
        <g transform="rotate(17 40 40)">
          <path d="M30 6Q40 3 50 6L55 40L50 74Q40 77 30 74L25 40Z" fill="var(--cloth-deep)" />
          <path d="M37 11H43M37 16H43M37 64H43M37 69H43" stroke="var(--pack-strap)" strokeWidth="3.5" />
          <path d="M61 32V41" stroke="var(--brass)" strokeWidth="7" />
          <circle cx="40" cy="40" r="22" fill="var(--pack-strap)" />
          <circle cx="40" cy="40" r="18" fill="var(--seam)" stroke="var(--shoe)" strokeWidth="2.7" />
          <path d="M40 27V40L49 43" stroke="var(--light-stitch)" strokeWidth="3.5" />
          <circle cx="40" cy="40" r="3" fill="var(--brass)" />
        </g>
      );
    case "band":
      return (
        <g transform="rotate(-14 40 40)">
          <path
            d="M7 29C10 12 70 12 73 29V51H7ZM14 31Q40 40 66 31Q40 21 14 31Z"
            fillRule="evenodd"
            fill="var(--cloth-deep)"
          />
          <path d="M7 29Q40 44 73 29V53Q40 69 7 53Z" fill="var(--cloth)" />
          <path d="M8 35Q40 49 72 35M8 48Q40 62 72 48" fill="none" stroke="var(--patch)" strokeWidth="2.5" />
          <path d="M45 36H66V54H45Z" fill="var(--cloth)" />
          <Stitch x={48} y={38} />
        </g>
      );
    case "sling":
      return (
        <g transform="rotate(-10 40 40)">
          <path d="M15 40Q16 10 40 10Q64 10 65 40" fill="none" stroke="var(--pack-strap)" strokeWidth="5" />
          <rect x="10" y="33" width="60" height="36" rx="7" fill="var(--leather)" />
          <rect x="14" y="38" width="52" height="27" rx="5" fill="var(--pack)" />
          <path d="M10 37Q10 32 16 32H64Q70 32 70 37L67 50H13Z" fill="var(--pack-light)" />
          <path d="M13 50H67M20 39H59" stroke="var(--pack-shadow)" strokeWidth="2" />
          <rect x="36" y="45" width="8" height="11" rx="2" fill="var(--pack-strap)" />
          <path d="M39 49H41" stroke="var(--brass)" strokeWidth="3" />
        </g>
      );
    case "zip":
      return <Jacket hood={false} />;
    case "shell":
      return <Jacket hood />;
    case "pack":
      return (
        <g>
          <rect x="32" y="6" width="16" height="15" rx="6" stroke="var(--pack-strap)" strokeWidth="4" />
          <rect x="12" y="39" width="56" height="28" rx="6" fill="var(--pack-shadow)" />
          <path d="M18 29Q18 12 40 12Q62 12 62 29V64Q62 72 54 72H26Q18 72 18 64Z" fill="var(--pack)" />
          <path d="M17 28Q17 11 40 11Q63 11 63 28L60 36H20Z" fill="var(--pack-light)" />
          <path d="M20 35Q40 39 60 35" stroke="var(--leather)" strokeWidth="3" />
          <path d="M29 16V41M51 16V41" stroke="var(--pack-strap)" strokeWidth="5" />
          <path d="M29 33V37M51 33V37" stroke="var(--brass)" strokeWidth="6" />
          <rect x="23" y="46" width="34" height="21" rx="3" fill="var(--leather)" />
          <path d="M23 46H57V52L40 55L23 52Z" fill="var(--pack-light)" />
          <rect x="38" y="52" width="5" height="7" rx="1" fill="var(--pack-strap)" />
        </g>
      );
    case "cap":
      return (
        <g transform="rotate(-7 40 40)">
          <path d="M19 46Q19 19 46 18Q73 19 73 55L20 49Z" fill="var(--cloth)" />
          <path
            d="M19 46Q19 23 41 18Q55 23 53 49Z"
            fill="var(--light-stitch)"
            stroke="var(--cloth-light)"
            strokeWidth="1.6"
          />
          <path d="M45 19Q62 30 62 50" stroke="var(--cloth-light)" strokeWidth="2" />
          <path
            d="M21 44Q9 47 3 56C6 62 22 61 40 54Q54 49 72 57L73 51Q47 43 21 44Z"
            fill="var(--cloth-deep)"
          />
          <path d="M3 56Q13 43 40 48Q21 49 3 56Z" fill="var(--cloth-light)" />
          <Stitch x={30} y={28} color="var(--cloth-deep)" />
          <ellipse cx="44" cy="18" rx="4" ry="2.6" fill="var(--cloth-deep)" />
        </g>
      );
    case "trek":
      return (
        <g>
          {[-24, 24].map((angle) => (
            <g key={angle} transform={`rotate(${angle} 40 40)`}>
              <path d="M40 9V73" stroke="var(--pack-strap)" strokeWidth="4" />
              <path d="M34 64H46" stroke="var(--shorts-shade)" strokeWidth="4" />
              <path d="M40 26V41" stroke="var(--cloth)" strokeWidth="5" />
              <path d="M39 43V48" stroke="var(--brass)" strokeWidth="4" />
              <path
                d="M40 9Q20 28 31 28Q36 28 40 16"
                stroke="var(--pack-strap)"
                strokeWidth="2.5"
                fill="none"
              />
              <rect x="35" y="5" width="10" height="22" rx="4" fill="var(--leather)" />
              <path d="M37 11H43" stroke="var(--pack-light)" strokeWidth="3" />
            </g>
          ))}
        </g>
      );
    case "flag":
      return (
        <g>
          <path d="M26 9V66" stroke="var(--pack-strap)" strokeWidth="4" />
          <path d="M26 12L72 27L26 44Z" fill="var(--cloth)" />
          <path d="M32 20L56 27L32 36Z" fill="var(--patch)" />
          <path d="M5 70L27 48L39 59L47 51L72 70Z" fill="var(--horizon)" />
          <path d="M16 59L27 48L37 57L29 56L26 60L23 56Z" fill="var(--light-stitch)" />
          <path d="M28 70L47 51L72 70Z" fill="var(--horizon-deep)" />
        </g>
      );
  }
}

export function TrailGear({ item, shirt }: { item: Item; shirt: Avatar["shirt"] }) {
  return (
    <svg
      className="trail-gear"
      viewBox="0 0 80 80"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      data-shirt={shirt}
      data-style={item}
      focusable="false"
      aria-hidden="true"
    >
      <ItemDrawing id={item} />
    </svg>
  );
}
