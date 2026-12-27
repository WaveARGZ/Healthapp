import type { Avatar, Stage } from "@/lib/avatar";

// Original layered vector. The same face and clothing render at portrait,
// home, and trail scale. No generated files, external artwork or photo input.
type Appearance = Pick<Avatar, "hair" | "hairColor" | "skin" | "shirt" | "glasses" | "expression">;
type Outfit = Stage["id"];
function HairBack({ hair }: Pick<Appearance, "hair">) {
  return (
    <g fill="var(--hair-shadow)">
      {hair === "bun" && (
        <g>
          <path d="M114 34C103 22 114 4 127 5C146 -1 158 23 144 35L128 43Z" fill="var(--hair)" />
          <path d="M126 10Q144 5 146 23Q140 12 126 10" fill="var(--hair-hi)" />
          <path d="M121 24Q132 40 144 26Q143 37 124 38Z" />
        </g>
      )}
      {hair === "pony" && (
        <g>
          <path
            d="M124 36Q152 16 163 45C170 68 158 85 182 93Q173 98 166 93L173 100C148 99 142 82 144 61Q143 47 133 49Z"
            fill="var(--hair)"
          />
          <path d="M136 41C161 31 148 91 170 97Q148 98 145 70Q143 50 136 47Z" />
          <path d="M144 35Q161 34 160 61Q157 41 144 35Z" fill="var(--hair-hi)" />
          <path d="M132 32 139 49" stroke="var(--cloth-light)" strokeWidth="5" />
        </g>
      )}
      {hair === "bob" && (
        <path d="M67 43Q67 79 58 85Q64 90 79 87L73 92Q96 98 108 89Q125 102 147 87Q138 80 140 51Z" />
      )}
      <path d="M68 61Q57 27 95 18C125 9 147 41 134 69L126 86L121 81L116 95L106 87L86 82Z" />
    </g>
  );
}
function Fringe({ hair }: Pick<Appearance, "hair">) {
  switch (hair) {
    case "crop":
      return (
        <g fill="var(--hair)">
          <path d="M66 48Q61 30 77 22L74 18L86 18C118 6 145 27 135 61L124 66L118 57L112 38L92 32L72 38Z" />
          <path d="M68 41Q67 26 90 21Q73 30 68 41Z" fill="var(--hair-hi)" />
        </g>
      );
    case "wave":
      return (
        <g fill="var(--hair)">
          <path d="M69 59Q55 55 61 42Q51 32 66 27Q62 16 78 17Q84 5 97 14Q113 4 121 16Q137 12 138 27Q150 35 138 47Q143 62 124 66L119 58Q111 60 110 44Q99 50 91 39Q85 49 74 45Z" />
          <path
            d="M64 38Q65 27 80 30Q77 18 95 19Q82 24 86 33Q70 28 64 38M97 21Q113 12 117 26Q110 19 97 21"
            fill="var(--hair-hi)"
          />
        </g>
      );
    case "bob":
      return (
        <g fill="var(--hair)">
          <path d="M64 57Q55 9 102 12Q144 11 140 57Q139 78 147 87Q135 94 119 93Q125 89 125 85Q113 89 111 74L112 50L105 34L106 49L81 47L79 38L77 47L70 47L67 76L60 85Q65 75 64 57Z" />
          <path
            d="M69 38Q71 20 96 18Q80 22 69 38M123 30Q138 49 127 75Q132 46 123 30Z"
            fill="var(--hair-hi)"
          />
          <path d="M117 50Q109 84 128 84L119 93Q106 88 117 50" fill="var(--hair-shadow)" />
        </g>
      );
    case "bun":
    case "pony":
      return (
        <g fill="var(--hair)">
          <path d="M66 47Q60 28 80 20Q96 5 120 19Q145 29 134 60L122 64L116 57L115 71Q108 63 111 49Q90 45 81 33Q74 46 72 60L69 46L66 65Z" />
          <path d="M78 30Q91 9 121 26Q94 17 78 30M93 30Q103 39 123 40Q102 44 93 30" fill="var(--hair-hi)" />
        </g>
      );
    default:
      return (
        <g fill="var(--hair)">
          <path d="M68 58L61 47L63 38L55 39Q57 30 72 21L68 17Q80 11 94 14L103 9L106 14C135 12 145 37 137 58L131 68L122 65L117 54L115 65L108 53L102 35Q91 45 76 46L84 37Q77 43 70 43Z" />
          <path
            d="M65 31Q76 17 99 18L87 22L91 24Q81 23 65 31M108 23Q126 20 134 41L122 31L125 36Z"
            fill="var(--hair-hi)"
          />
        </g>
      );
  }
}
function Face({ style: a, band, cap }: { style: Appearance; band: boolean; cap: boolean }) {
  const dark = a.skin === "deep";
  const glasses = a.glasses !== "none";
  const smile = a.expression === "smile";
  const focused = a.expression === "focus";
  return (
    <g>
      <path d="M93 78h25l-1 22q-5 11-25 7l-1-7Z" fill="var(--skin)" />
      <path d="M93 77L118 72Q115 93 92 98Z" fill="var(--shadow-skin)" />
      <path d="M69 46Q72 18 103 23Q130 26 125 61Q123 84 96 90Q74 93 69 74L65 68L69 61Z" fill="var(--skin)" />
      <path
        d="M110 42Q121 77 97 88Q118 87 125 65L118 37M69 51L72 40L106 30L113 44Q96 38 84 44Z"
        fill="var(--shadow-skin)"
      />
      <g fill="var(--cheek)" opacity={dark ? ".16" : ".27"}>
        <ellipse cx="103" cy="67" rx="7" ry="3.6" />
        <ellipse cx="73" cy="67" rx="3.4" ry="2.9" />
      </g>
      <g stroke="var(--bark)" fill="none" strokeWidth="2.3">
        <path d={focused ? "M73 48L82 51M93 51L105 47" : "M73 51q4-3 9-1M93 49q6-3 12 1"} />
      </g>
      {smile ? (
        <path d="M73 60Q77 53 81 59M93 59Q98 52 102 60" fill="none" stroke="var(--seam)" strokeWidth="2.6" />
      ) : (
        <>
          <g fill="var(--seam)">
            <ellipse cx="77" cy="58" rx="2.6" ry="3.7" />
            <ellipse cx="97" cy="58" rx="2.8" ry="3.8" />
          </g>
          <g fill="var(--light-stitch)">
            <circle cx="77.6" cy="56.3" r=".9" />
            <circle cx="97.7" cy="56.3" r=".95" />
          </g>
        </>
      )}
      <path
        d="M86 60L82 67L87 68"
        fill="none"
        stroke={dark ? "var(--bark)" : "var(--shadow-skin)"}
        strokeWidth="1.7"
      />
      {smile ? (
        <g>
          <path d="M81 72Q90 74 100 70Q95 86 83 78Z" fill="var(--lip)" />
          <path d="M82 72Q90 74 99 70L97 74Q92 77 83 75Z" fill="var(--light-stitch)" />
        </g>
      ) : (
        <path
          d={focused ? "M85 76L95 75" : "M84 75Q90 79 97 72"}
          stroke="var(--lip)"
          strokeWidth="2.05"
          fill="none"
        />
      )}
      <Fringe hair={a.hair} />
      {band && (
        <g>
          <path d="M63 37Q93 26 135 39L133 51Q94 38 65 48Z" fill="var(--cloth)" />
          <path d="M65 40Q99 30 134 43" stroke="var(--patch)" fill="none" strokeWidth="2" />
        </g>
      )}
      {a.hair !== "bob" && (
        <g>
          <path d="M117 62Q126 51 131 59Q135 69 121 73L117 72" fill="var(--skin)" />
          <path d="M122 65q3-4 5-2" stroke="var(--shadow-skin)" strokeWidth="2.2" fill="none" />
        </g>
      )}
      {glasses && (
        <g fill="none" stroke="var(--outline)" strokeWidth="2.2">
          <rect x="67" y="50" width="18" height="17.8" rx={a.glasses === "round" ? 9 : 4} />
          <rect x="90" y="50" width="21" height="18.5" rx={a.glasses === "round" ? 10 : 4} />
          <path d="M85 56q2-2 5 0M111 57l11 2" />
        </g>
      )}
      {cap && (
        <g>
          <path d="M62 37Q61 12 89 9Q133 3 140 40L138 49L115 45Z" fill="var(--light-stitch)" />
          <path d="M90 9Q112 14 110 39L139 46Q136 3 90 9Z" fill="var(--cloth)" />
          <path d="M96 10Q117 11 122 40L126 41Q123 14 96 10Z" fill="var(--cloth-light)" />
          <path d="M111 34Q63 26 40 39Q31 48 74 43Q91 41 115 46L138 51L139 44Z" fill="var(--cloth-deep)" />
          <path d="M113 41C83 30 50 36 39 42Q37 34 69 32Q94 31 113 41Z" fill="var(--cloth-light)" />
          <path
            d="M76 29L82 15H89Q98 16 90 22Q93 27 88 29H83L84 26H87L87 24H84L85 21H88Q91 18 87 18H85L80 29Z"
            fill="var(--cloth-deep)"
          />
          <ellipse cx="93" cy="9" rx="5" ry="2.8" fill="var(--cloth-deep)" />
        </g>
      )}
    </g>
  );
}

function Footwear({ trail }: { trail: boolean }) {
  return (
    <g>
      <path d="M46 276L68 281L61 309L37 309Z M128 271L151 265L163 294L139 300Z" fill="var(--sock)" />
      <g fill="none" stroke="var(--cloth)" strokeWidth="3">
        <path d="M45 280L66 285M43 286L64 291M132 278L152 272M135 284L155 278" />
      </g>
      <g transform="translate(0 -4) rotate(-20 151 304)">
        <path
          d="M138 288Q146 295 163 290L169 306L165 315H117Q108 314 111 308Q111 305 127 301Z"
          fill={trail ? "var(--leather)" : "var(--cloth-deep)"}
        />
        <path d="M139 293L149 302L158 296L162 310L122 309Z" fill={trail ? "var(--pack)" : "var(--cloth)"} />
        <path d="M110 307Q130 311 169 305L169 314H120Q109 314 110 307" fill="var(--shoe)" />
        <path d="M115 314Q131 316 167 314" stroke="var(--shorts-shade)" strokeWidth="3" fill="none" />
        <path d="M131 298l4 3M135 295l4 3M144 303l8-5" strokeWidth="2.6" stroke="var(--sock)" />
      </g>
      <path
        d="M40 294Q47 303 61 296L65 316L16 319Q8 316 14 310L30 303Z"
        fill={trail ? "var(--leather)" : "var(--cloth)"}
      />
      <path d="M15 309Q22 306 31 311L43 316L17 317Z" fill="var(--shoe-mid)" />
      <path d="M51 309L60 301L65 314L53 317Z" fill={trail ? "var(--pack-shadow)" : "var(--cloth-deep)"} />
      <path d="M12 313Q37 317 64 311L66 320L21 322Q10 321 12 313Z" fill="var(--sock)" />
      <path d="M14 320Q26 324 65 320" stroke="var(--shorts-shade)" strokeWidth="3.4" fill="none" />
      <path d="M31 304l4 3m0-7 4 4m3 6 9-6" fill="none" stroke="var(--sock)" strokeWidth="2.6" />
    </g>
  );
}
function Legs({ trail }: { trail: boolean }) {
  return (
    <g>
      {!trail && (
        <>
          <path
            d="M94 213L127 209L138 238Q142 244 144 253L154 274L132 282L118 260L111 249L96 237Z"
            fill="var(--shadow-skin)"
          />
          <path d="M79 211L109 222L86 257L66 286L45 281L60 249Q62 242 65 241Z" fill="var(--skin)" />
          <path
            d="M75 217L103 229L90 248L83 242L63 237ZM81 255L62 282L55 283L71 257Z"
            fill="var(--shadow-skin)"
          />
        </>
      )}
      <Footwear trail={trail} />
      {trail ? (
        <g>
          <path
            d="M78 173L135 171L142 221L139 232L159 276L131 288L108 250L99 227L68 291L40 280L58 242L56 237Z"
            fill="var(--shorts)"
          />
          <path
            d="M72 198L83 207L74 232L62 230ZM132 228L145 272L133 277L113 234L111 214L138 211L140 223Z"
            fill="var(--shorts-mid)"
          />
          <path
            d="M95 207L105 219L97 237L90 242L80 237L93 236ZM109 214L139 209L137 217L110 219Z"
            fill="var(--shorts-shade)"
          />
        </g>
      ) : (
        <g>
          <path
            d="M75 171L132 173L142 223Q131 233 108 237L99 216L88 238Q68 234 55 224Z"
            fill="var(--shorts)"
          />
          <path
            d="M77 172L129 181L134 198Q104 191 71 197ZM95 193L103 218L101 221L97 218L88 238L79 236Z"
            fill="var(--shorts-shade)"
          />
          <path d="M124 191L132 188L141 224L130 230Z" fill="var(--shorts-mid)" />
          <path d="M60 220q14 9 28 11M110 231l27-9" stroke="var(--shoe-mid)" strokeWidth="2" fill="none" />
          <path d="M121 197l5 21" stroke="var(--shoe)" strokeWidth="2.4" />
        </g>
      )}
    </g>
  );
}
function Gear({ trek, flag }: { trek: boolean; flag: boolean }) {
  return (
    <g>
      {flag && (
        <g>
          <path d="M163 139L181 21" stroke="var(--shorts-shade)" strokeWidth="4" />
          <path d="M180 24L207 42L175 52Z" fill="var(--cloth)" />
          <path d="M182 33L195 41L180 45Z" fill="var(--light-stitch)" />
        </g>
      )}
      <path
        d="M115 114Q122 92 147 96L159 99Q168 100 170 126L175 166Q171 184 155 186L130 183Z"
        fill="var(--pack-shadow)"
      />
      <path d="M132 102Q164 88 169 112L175 145L157 178L141 179Z" fill="var(--pack)" />
      <path d="M134 110L139 98Q156 91 166 103L171 117L139 121Z" fill="var(--pack-light)" />
      <path d="M147 103L157 182M138 121L171 117" stroke="var(--pack-strap)" strokeWidth="4" fill="none" />
      <path d="M149 139L175 135L179 158L177 173L152 177Z" fill="var(--leather)" />
      <path d="M149 139L176 135L177 144L151 150Z" fill="var(--pack-light)" />
      <path d="M164 147L165 152" stroke="var(--pack-strap)" strokeWidth="4" />
      {trek && (
        <g transform="rotate(-9 154 95)">
          <rect x="128" y="80" width="49" height="23" rx="10" fill="var(--cloth-deep)" />
          <rect x="135" y="81" width="43" height="19" rx="9" fill="var(--cloth)" />
          <circle cx="170" cy="92" r="10" fill="var(--cloth-light)" />
          <path
            d="M172 85q-9-2-8 8q4 9 10 1q3-7-4-5"
            fill="none"
            stroke="var(--cloth-deep)"
            strokeWidth="2.2"
          />
          <path d="M145 80v22" stroke="var(--pack-strap)" strokeWidth="5" />
        </g>
      )}
    </g>
  );
}
function FarArm({ jacket, trek }: { jacket: boolean; trek: boolean }) {
  return (
    <g>
      {trek && (
        <g>
          <path d="M49 145L15 315" fill="none" stroke="var(--shorts-shade)" strokeWidth="3.5" />
          <path d="M49 145L43 176" stroke="var(--pack-shadow)" strokeWidth="8" />
          <path d="M11 306h13" stroke="var(--shorts)" strokeWidth="3.5" />
        </g>
      )}
      <path
        d={
          trek
            ? "M53 169L40 169Q34 166 38 154Q42 148 52 154L57 160Z"
            : "M69 129L89 133L60 198Q62 209 54 211L45 209Q40 201 49 191L57 157Z"
        }
        fill="var(--shadow-skin)"
      />
      {jacket ? (
        <g>
          <path
            d={
              trek
                ? "M82 102Q62 103 59 144L50 152L53 173Q73 176 84 156L96 113Z"
                : "M83 102Q69 99 58 134L44 187L65 198L88 135Z"
            }
            fill="var(--cloth-deep)"
          />
          <path
            d={trek ? "M60 122Q67 102 82 102L83 127L56 142Z" : "M61 123Q70 102 82 102L83 135L55 143Z"}
            fill="var(--cloth)"
          />
          <path
            d={trek ? "M51 153L55 171" : "M48 189L62 195"}
            fill="none"
            stroke="var(--shorts)"
            strokeWidth="7"
          />
        </g>
      ) : (
        <path d="M84 101Q69 101 56 132L79 145Z" fill="var(--cloth-deep)" />
      )}
    </g>
  );
}

function Jacket({
  pack,
  hood,
  trek,
  cap,
  bag,
}: {
  pack: boolean;
  hood: boolean;
  trek: boolean;
  cap: boolean;
  bag: boolean;
}) {
  return (
    <g>
      {hood && <path d="M84 107Q71 83 128 89Q144 96 142 109Q117 114 84 107" fill="var(--cloth-deep)" />}
      <path
        d="M91 95L114 94L130 103Q142 112 137 144L140 182Q118 195 67 182L69 164L66 157L71 111Q75 104 91 95Z"
        fill="var(--cloth)"
      />
      <path
        d="M133 117L120 161L108 173L133 169L122 178L139 176Z M68 166L85 171L68 159Z"
        fill="var(--cloth-deep)"
      />
      {hood && (
        <>
          <path
            d="M72 111L90 99L126 105L138 123L136 147L109 132L93 138L70 127Z"
            fill={cap ? "var(--cloth-light)" : "var(--light-stitch)"}
          />
          <path
            d="M70 127L93 137L112 132"
            fill="none"
            stroke={cap ? "var(--light-stitch)" : "var(--cloth-deep)"}
            strokeWidth="3"
          />
        </>
      )}
      <path d="M89 109L92 184" fill="none" stroke="var(--shorts)" strokeWidth="2.8" />
      <path d="M69 181Q110 189 138 181" stroke="var(--cloth-deep)" strokeWidth="6" fill="none" />
      <path
        d="M88 114L88 156M112 154L103 171"
        fill="none"
        stroke="var(--patch)"
        opacity=".6"
        strokeWidth="1.7"
      />
      <path
        d="M99 124L103 113H110Q114 114 111 118Q114 124 105 124L106 121H109V120H106V118H109V116H106L103 124Z"
        fill={hood ? "var(--cloth-deep)" : "var(--patch)"}
      />
      {pack && (
        <>
          <path d="M80 103Q75 108 74 128L74 169L66 172Q64 129 73 109Z" fill="var(--pack-strap)" />
          <path
            d="M135 104C115 83 105 126 119 161L135 176"
            stroke="var(--pack-strap)"
            strokeWidth="11"
            fill="none"
          />
          <path d="M133 102Q114 86 114 128" stroke="var(--leather)" strokeWidth="5" fill="none" />
          <path d="M72 138L110 136" stroke="var(--pack-strap)" strokeWidth="4.6" />
          <rect x="83" y="133" width="10" height="8" rx="1" fill="var(--shorts-shade)" />
        </>
      )}
      {bag && <Sling />}
      {trek && <path d="M78 99L120 94L120 111L93 129Z" fill="var(--pack)" />}
    </g>
  );
}
function Sling() {
  return (
    <g>
      <path d="M114 101L71 158L65 151L106 98Z" fill="var(--pack-strap)" />
      <path d="M60 153L96 139L107 169Q78 184 66 178Z" fill="var(--pack-shadow)" />
      <path d="M60 151L99 138L102 151L62 164Z" fill="var(--pack)" />
      <path d="M65 154L95 144" stroke="var(--light-stitch)" strokeWidth="2" />
      <path d="M85 157L86 163" stroke="var(--shorts-shade)" strokeWidth="4" />
    </g>
  );
}
function Tee({ bag }: { bag: boolean }) {
  return (
    <g>
      <path
        d="M91 95Q79 98 75 104L71 127L72 151L67 180Q100 189 138 181L132 113L120 98L111 95Z"
        fill="var(--cloth)"
      />
      <path d="M130 120L136 163L106 174L116 166L93 163L115 159Z" fill="var(--cloth-deep)" />
      <path d="M72 122L132 124L132 134L71 132Z" fill="var(--patch)" />
      <path d="M71 137L131 139" stroke="var(--patch)" strokeWidth="2.5" />
      {bag && <Sling />}
    </g>
  );
}
function NearArm({
  jacket,
  watch,
  pack,
  cap,
}: {
  jacket: boolean;
  watch: boolean;
  pack: boolean;
  cap: boolean;
}) {
  return (
    <g>
      {pack ? (
        <g>
          <path
            d="M123 111Q139 102 145 128L153 161Q154 174 140 176Q131 178 103 148L114 133L127 140Z"
            fill="var(--cloth-deep)"
          />
          <path d="M120 109Q137 99 145 126L151 160Q142 176 131 163L119 149Z" fill="var(--cloth)" />
          <path
            d="M124 109Q134 105 139 111L147 130L122 128Z"
            fill={cap ? "var(--cloth-light)" : "var(--light-stitch)"}
          />
          <path
            d="M121 129L145 133"
            stroke={cap ? "var(--light-stitch)" : "var(--cloth-deep)"}
            strokeWidth="2"
          />
          <path d="M112 129Q116 118 103 117L98 120L99 135L106 143L116 138Z" fill="var(--skin)" />
          <path d="M100 131Q98 123 107 123L109 120" stroke="var(--shadow-skin)" strokeWidth="2" fill="none" />
          <path d="M104 145L115 130L143 150L135 168L123 164Z" fill="var(--cloth)" />
          <path d="M107 145L119 133" stroke="var(--shorts-shade)" strokeWidth="7" />
          <circle cx="114" cy="138" r="6" fill="var(--outline)" stroke="var(--shoe)" strokeWidth="1.4" />
          <path d="M125 148l15 7m-7-5 6-4" fill="none" stroke="var(--cloth-light)" strokeWidth="2.4" />
        </g>
      ) : (
        <g>
          <path
            d="M132 125L148 126L155 160L151 198Q154 208 147 212L138 211L134 205L137 195L135 162Z"
            fill="var(--skin)"
          />
          <path d="M133 137L150 134L151 143L135 150L143 161L138 193L137 161Z" fill="var(--shadow-skin)" />
          {jacket ? (
            <g>
              <path
                d="M125 107C141 96 149 119 152 140L158 164L154 192L132 191L134 164L123 137Z"
                fill="var(--cloth)"
              />
              <path d="M123 126L149 139L150 144L125 133Z" fill="var(--patch)" />
              <path d="M135 165L148 156L141 166L151 175L136 170Z" fill="var(--cloth-deep)" />
              <path d="M133 192H153" stroke="var(--cloth-deep)" strokeWidth="6" />
            </g>
          ) : (
            <path d="M123 106Q142 97 151 134L127 142L122 135Z" fill="var(--cloth-light)" />
          )}
          {watch && (
            <g>
              <path d="M136 186L152 187" stroke="var(--shorts-shade)" strokeWidth="7" />
              <circle
                cx="145"
                cy="186.5"
                r="6.4"
                fill="var(--outline)"
                stroke="var(--shoe)"
                strokeWidth="1.6"
              />
              <path d="M145 183v4l3 1" fill="none" stroke="var(--sock)" strokeWidth="1.15" />
            </g>
          )}
        </g>
      )}
    </g>
  );
}
export function AvatarArt({
  look,
  outfit,
  crop = "full",
}: {
  look: Appearance;
  outfit: Outfit;
  crop?: "full" | "face" | "bust";
}) {
  const trek = outfit === "trek" || outfit === "flag";
  const cap = trek || outfit === "cap";
  const pack = cap || outfit === "pack";
  const hood = pack || outfit === "shell";
  const jacket = hood || outfit === "zip";
  const bag = outfit === "sling" || outfit === "zip";
  const faceOnly = crop === "face";
  return (
    <svg
      className="trail-art"
      viewBox={faceOnly ? "45 0 112 112" : crop === "bust" ? "30 -4 145 145" : "3 -2 206 334"}
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
      data-skin={look.skin}
      data-tone={look.hairColor}
      data-shirt={look.shirt}
      data-style={outfit}
      data-expression={look.expression}
      focusable="false"
      aria-hidden="true"
    >
      {!faceOnly && pack && <Gear trek={trek} flag={outfit === "flag"} />}
      {!faceOnly && <FarArm jacket={jacket} trek={trek} />}
      {crop === "full" && <Legs trail={trek} />}
      <HairBack hair={look.hair} />
      {jacket ? <Jacket pack={pack} hood={hood} trek={trek} cap={cap} bag={bag} /> : <Tee bag={bag} />}
      <Face style={look} band={outfit === "band" || outfit === "sling" || outfit === "zip"} cap={cap} />
      <path
        d="M89 99Q100 115 119 98"
        fill="none"
        stroke={jacket ? "var(--cloth-deep)" : "var(--patch)"}
        strokeWidth="4"
      />
      {!faceOnly && <NearArm jacket={jacket} watch={outfit !== "tee"} pack={pack} cap={cap} />}
    </svg>
  );
}
