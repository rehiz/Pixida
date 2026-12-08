// Suitcase on the login page, and closed on the home page. `packed` lists the form fields that are filled in, one item each;
// `sock` drops a sock over the side (an error), `closed` shuts the lid,
// `sticker` is an airport code to show instead of the compass. Motion is in App.css
export default function Suitcase({ packed, sock, closed, sticker }) {
  const item = (field) => `case_item${packed.includes(field) ? " packed" : ""}`;

  return (
    <svg className={`suitcase${closed ? " closed" : ""}`} viewBox="0 0 480 430" aria-hidden="true">
      <ellipse cx="240" cy="412" rx="212" ry="13" fill="#082f49" opacity="0.14" />

      {/* Lid */}
      <g className="case_lid">
        <rect x="48" y="36" width="384" height="216" rx="30" fill="#075985" />
        <g className="case_lining">
          <rect x="64" y="52" width="352" height="200" rx="18" fill="#cde6f5" />
          <path d="M64 142 Q240 176 416 142 V252 H64Z" fill="#b4d8ed" />
          <path d="M64 142 Q240 176 416 142" fill="none" stroke="#8fbfdc" strokeWidth="4" />
        </g>
      </g>

      {/* Inside, behind the front panel */}
      <rect x="44" y="244" width="392" height="40" rx="10" fill="#0b4168" />

      <g className={item("username")}>
        <rect x="76" y="196" width="28" height="14" rx="4" fill="#3d6580" />
        <rect x="58" y="206" width="82" height="76" rx="10" fill="#4f7b98" />
        <circle cx="99" cy="234" r="20" fill="#e9f3f9" />
        <circle cx="99" cy="234" r="13" fill="#17384d" />
        <circle cx="94" cy="229" r="4" fill="#8fbfdc" />
        <rect x="122" y="213" width="11" height="8" rx="2" fill="#f5b840" />
      </g>

      <g className={item("email")}>
        <rect x="132" y="178" width="112" height="106" rx="12" fill="#ffffff" />
        <path d="M132 218H244M132 234H244M132 250H244" stroke="#7fb8dc" strokeWidth="5" />
        <path d="M162 178 Q188 214 214 178Z" fill="#cde6f5" />
        <path d="M162 178 Q188 214 214 178" fill="none" stroke="#7fb8dc" strokeWidth="5" />
      </g>

      <g className={item("confirmPassword")}>
        <ellipse cx="390" cy="250" rx="40" ry="26" fill="#f5b840" />
        <circle cx="376" cy="214" r="22" fill="#f5b840" />
        <path d="M358 211 q-13 2 -12 8 q7 5 15 0Z" fill="#e07a3f" />
        <circle cx="370" cy="209" r="3.5" fill="#082f49" />
      </g>

      <g className={item("password")}>
        <path d="M254 224 H346" stroke="#082f49" strokeWidth="7" strokeLinecap="round" />
        <path d="M254 222 h40 v14 a20 20 0 0 1 -40 0Z" fill="#082f49" />
        <path d="M306 222 h40 v14 a20 20 0 0 1 -40 0Z" fill="#082f49" />
        <path d="M262 244 l12 -16M314 244 l12 -16" stroke="#7fb8dc" strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* Front */}
      <rect x="80" y="396" width="36" height="18" rx="8" fill="#082f49" />
      <rect x="364" y="396" width="36" height="18" rx="8" fill="#082f49" />
      <path d="M40 260 a8 8 0 0 1 8 -8 H432 a8 8 0 0 1 8 8 V374 a30 30 0 0 1 -30 30 H70 a30 30 0 0 1 -30 -30Z" fill="#0369a1" />
      <path d="M40 260 a8 8 0 0 1 8 -8 H432 a8 8 0 0 1 8 8 V266 H40Z" fill="#075985" />
      <path d="M60 284V384M420 284V384" stroke="#075985" strokeWidth="5" strokeLinecap="round" />
      <rect x="138" y="254" width="32" height="30" rx="6" fill="#f5b840" />
      <rect x="310" y="254" width="32" height="30" rx="6" fill="#f5b840" />
      <rect x="194" y="290" width="92" height="30" rx="15" fill="none" stroke="#082f49" strokeWidth="10" />
      {/* Pixida compass sticker */}
      <g transform="rotate(-10 114 346)">
        {sticker ? (
          <>
            <rect x="70" y="318" width="116" height="56" rx="10" fill="#ffffff" />
            <text x="128" y="361" textAnchor="middle" fontSize="42" fontWeight="600" fill="#0369a1">{sticker}</text>
          </>
        ) : (
          <>
            <circle cx="114" cy="346" r="30" fill="#ffffff" />
            <circle cx="114" cy="346" r="20" fill="none" stroke="#0369a1" strokeWidth="4" />
            <path d="M124 336 L118 350 L104 356 L110 342Z" fill="#0369a1" />
          </>
        )}
      </g>

      {sock && (
        <g transform="translate(84 0)"><g className="case_sock">
          <path d="M276 244 H308 V312 H330 a15 15 0 0 1 0 32 H294 a18 18 0 0 1 -18 -18Z" fill="#ef8a72" />
          <path d="M276 262H308M276 282H308" stroke="#ffffff" strokeWidth="7" />
          <path d="M330 312 a15 15 0 0 1 0 32Z" fill="#d96b52" stroke="#d96b52" strokeWidth="3" />
        </g></g>
      )}
    </svg>
  );
}
