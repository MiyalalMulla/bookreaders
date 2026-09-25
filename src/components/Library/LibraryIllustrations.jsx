import React from 'react';

// Still-life illustration for Left Sidebar Card:
// A terracotta pot plant, stacked books (slate blue, teal, brown), a steaming mug, and table line
export function StillLifeBooks() {
  return (
    <svg 
      viewBox="0 0 200 120" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg" 
      className="w-full h-auto max-h-[105px]"
    >
      {/* Background warm circles */}
      <circle cx="80" cy="65" r="32" fill="#ebaa5c" fillOpacity="0.15" />
      <circle cx="125" cy="70" r="28" fill="#e29c4a" fillOpacity="0.1" />

      {/* Ground table line */}
      <line x1="15" y1="105" x2="185" y2="105" stroke="#eddcc5" strokeWidth="2" strokeLinecap="round" />
      
      {/* Small book lying flat near the lamp */}
      <path d="M125 101 H144 L148 105 H129 Z" fill="#cfab84" />
      
      {/* Book stack (horizontal) */}
      {/* Book 1 (bottom): Slate Blue */}
      <rect x="48" y="92" width="70" height="13" rx="1.5" fill="#4a5a6a" />
      <rect x="114" y="93" width="3" height="11" fill="#eddcc5" />
      <line x1="58" y1="92" x2="58" y2="105" stroke="#3b4b5a" strokeWidth="1" />
      
      {/* Book 2 (top): Slate Gray */}
      <rect x="52" y="80" width="65" height="12" rx="1.5" fill="#7d808c" />
      <rect x="113" y="81" width="3" height="10" fill="#eddcc5" />
      <line x1="62" y1="80" x2="62" y2="92" stroke="#686b77" strokeWidth="1" />
      
      {/* Steaming Mug on top of the books */}
      <rect x="72" y="66" width="16" height="14" rx="1" fill="#ebaa5c" />
      <path d="M88 69 C90.5 69 91.5 72 88.5 75" stroke="#ebaa5c" strokeWidth="1.5" strokeLinecap="round" />
      {/* Steam lines */}
      <path d="M76 61 Q78 57 77 54" stroke="#cbbda8" strokeWidth="1" strokeLinecap="round" />
      <path d="M82 61 Q84 57 83 54" stroke="#cbbda8" strokeWidth="1" strokeLinecap="round" />

      {/* Terracotta Plant Pot on the right */}
      <path d="M110 78 L126 78 L122 105 L114 105 Z" fill="#d97a53" />
      <rect x="108" y="75" width="20" height="3" rx="0.5" fill="#c26c48" />
      
      {/* Leaves */}
      <path d="M118 75 C118 62 116 52 112 55 C108 58 114 68 118 75 Z" fill="#58855e" />
      <path d="M120 75 C128 64 134 60 133 66 C132 72 124 74 120 75 Z" fill="#80af87" />
      
      {/* Floor Lamp on the far right */}
      <line x1="162" y1="62" x2="162" y2="105" stroke="#75471e" strokeWidth="2.5" />
      <path d="M154 105 H170" stroke="#75471e" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M152 62 L172 62 L168 48 L156 48 Z" fill="#f4d068" stroke="#75471e" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
}

// Armchair Scene for Hero Banner:
// Orange/mustard armchair with white draped throw, coffee table with yellow steaming mug,
// and terracotta plant pot on the right
export function ArmchairScene() {
  return (
    <svg 
      viewBox="0 0 240 180" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg" 
      className="w-full h-auto max-w-[210px] drop-shadow-sm"
    >
      {/* Table & Chair Floor Shadows */}
      <ellipse cx="68" cy="152" rx="24" ry="4" fill="#eddcc5" opacity="0.4" />
      <ellipse cx="145" cy="154" rx="42" ry="6" fill="#eddcc5" opacity="0.4" />

      {/* Coffee Table */}
      <ellipse cx="68" cy="115" rx="20" ry="4" fill="#cfab84" />
      {/* Legs */}
      <line x1="68" y1="115" x2="68" y2="152" stroke="#b2916e" strokeWidth="2.5" />
      <line x1="56" y1="115" x2="52" y2="150" stroke="#b2916e" strokeWidth="2" />
      <line x1="80" y1="115" x2="84" y2="150" stroke="#b2916e" strokeWidth="2" />

      {/* Yellow Steaming Mug */}
      <path d="M64 104 H72 L71 113 H65 Z" fill="#f4d068" />
      <path d="M72 106 C74.5 106 75.5 109 72 111" stroke="#f4d068" strokeWidth="1.2" />
      {/* Steam curves */}
      <path d="M66 99 Q68 95 67 92" stroke="#bfb29c" strokeWidth="0.8" strokeLinecap="round" />
      <path d="M69 99 Q71 96 70 93" stroke="#bfb29c" strokeWidth="0.8" strokeLinecap="round" />

      {/* Terracotta Plant Pot on the right */}
      <path d="M188 120 L206 120 L202 150 L192 150 Z" fill="#d97a53" />
      <rect x="186" y="117" width="22" height="3" rx="0.5" fill="#c26c48" />

      {/* Plant Leaves */}
      <path d="M197 117 C197 100 194 80 188 85 C182 90 190 108 197 117 Z" fill="#58855e" />
      <path d="M194 117 C184 105 174 100 176 106 C178 112 188 115 194 117 Z" fill="#80af87" />
      <path d="M199 117 C210 102 220 98 219 105 C218 112 206 115 199 117 Z" fill="#6d9c74" />
      <path d="M198 117 C202 96 206 92 205 100 C204 108 199 115 198 117 Z" fill="#80af87" />

      {/* Cozy Mustard Armchair */}
      {/* Backrest shadow and backrest */}
      <rect x="108" y="70" width="70" height="70" rx="12" fill="#ebaa5c" />
      {/* Cushion */}
      <rect x="104" y="112" width="78" height="24" rx="6" fill="#df9845" />
      {/* Left armrest */}
      <rect x="94" y="100" width="16" height="36" rx="6" fill="#e29c4a" />
      {/* Right armrest */}
      <rect x="176" y="100" width="16" height="36" rx="6" fill="#e29c4a" />
      {/* Armchair legs */}
      <line x1="112" y1="136" x2="108" y2="154" stroke="#75471e" strokeWidth="3" strokeLinecap="round" />
      <line x1="174" y1="136" x2="178" y2="154" stroke="#75471e" strokeWidth="3" strokeLinecap="round" />

      {/* Draped white throw blanket */}
      <path d="M136 90 Q145 92 152 108 L152 134 Q146 136 138 134 L138 108 Z" fill="#faf6ef" />
      <path d="M138 134 C138 136 142 142 142 144 C142 146 139 148 139 148" stroke="#dad2c5" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M145 134 C145 136 149 142 149 144 C149 146 146 148 146 148" stroke="#dad2c5" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
