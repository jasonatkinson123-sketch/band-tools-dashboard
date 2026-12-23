// Bilingual pairs are [English, Spanish]. quiz.correct is the zero-based answer index.
// text is the safe action revealed after a choice. Each choice explains its own outcome.
const ValleyLibrary = {
 "verified": "2026-12-23",
 "sources": {
  "stop": {
   "name": "CGS § 14-279",
   "date": "2025",
   "url": "https://prdext3.cga.ct.gov/2025/pub/chap_248.htm#sec_14-279",
   "note": [
    "In Connecticut, stop immediately for a school bus with flashing red lights, at least 10 feet from its front or rear. Wait until the lights stop flashing. Follow specific instructions from a traffic officer. On a highway, only drivers on the far side of a physical barrier or safety island have the divider exception. Never turn toward a bus picking up or dropping off children at an intersection. The first state offense carries a $450 fine. Later state offenses carry $500–$1,000, up to 30 days in jail, or both.",
    "En Connecticut, detente de inmediato si parpadean las luces rojas del bus escolar. Deja al menos 10 pies delante o detrás y espera hasta que dejen de parpadear. Sigue las indicaciones del agente de tránsito. En carretera, la excepción por separación solo se aplica al otro lado de una barrera física o isleta de seguridad. En un cruce, no gires hacia el bus cuando suban o bajen niños. La primera infracción estatal cuesta $450. Las siguientes pueden costar de $500 a $1,000, hasta 30 días de cárcel o ambas penas."
   ],
   "short": "CT § 14-279"
  },
  "cam": {
   "name": "CGS § 14-279c",
   "date": "2026",
   "url": "https://www.cga.ct.gov/2026/sup/chap_248.htm#sec_14-279c",
   "note": [
    "A town with an approved camera ordinance can fine the vehicle owner $250 for an illegal pass. A police officer or authorized town employee checks the images first. A photo alone is not a ticket. The game uses this amount for practice. The state penalty is separate.",
    "En un municipio con una ordenanza de cámaras, rebasar el bus ilegalmente puede costarle $250 al dueño del auto. Primero un policía o empleado autorizado revisa las imágenes. Una foto por sí sola no es una multa. El juego usa este monto para practicar. La sanción estatal es distinta."
   ],
   "short": "CT § 14-279c"
  },
  "act": {
   "name": "CT • Public Act 26-95",
   "date": "2026-10-01",
   "url": "https://www.cga.ct.gov/2026/SUM/PDF/2026SUM00095-R01SB-00508-SUM.PDF",
   "note": [
    "Legislative summary. Third and later qualifying state violations carry a six-month suspension. Includes convictions, bond forfeitures and suspended judgments or sentences. Municipal camera violations are excluded.",
    "Resumen legislativo. Desde la tercera infracción estatal que cumpla los requisitos se suspende la licencia por seis meses. Incluye condenas, pérdida de fianza y fallos o penas en suspenso. No incluye infracciones municipales por cámara."
   ]
  },
  "derby": {
   "name": "Valley Independent Sentinel",
   "date": "2026-02-09",
   "url": "https://valley.newhavenindependent.org/2026/02/09/derby-school-board-wants-bus-cams-to-deter-passing-motorists/",
   "note": [
    "A Derby resident shared two videos in January 2026 of drivers passing stopped school buses on Derby Avenue. On February 3, the school board asked for bus cameras.",
    "En enero de 2026 una vecina compartió dos videos de autos que rebasaban buses escolares detenidos en Derby Avenue. El 3 de febrero, la junta escolar pidió cámaras."
   ]
  },
  "vote": {
   "name": "Valley Independent Sentinel",
   "date": "2026-06-24",
   "url": "https://valley.newhavenindependent.org/2026/06/24/derby-chooses-company-to-install-school-bus-cameras/",
   "note": [
    "Derby’s June 11 vote authorized the mayor to sign with Safe Fleet. The vote alone establishes no start date for enforcement.",
    "El 11 de junio Derby autorizó al alcalde a firmar con Safe Fleet. La votación por sí sola no fija cuándo empiezan las multas."
   ]
  },
  "shelton": {
   "name": "News 12 Connecticut",
   "date": "2025-09-25",
   "url": "https://connecticut.news12.com/2025/09/25/560-drivers-illegally-passed-shelton-school-buses-in-one-month-250-fines-begin-monday/jRvDIbbvFNheuWraD0fnr",
   "note": [
    "Shelton Student Transportation Service reported 560 illegal passes captured in one month. This figure counts passes, without measuring injuries, crashes or tickets.",
    "El servicio de transporte escolar de Shelton informó de 560 rebases ilegales grabados en un mes. La cifra cuenta rebases y no mide lesiones, choques ni multas."
   ]
  },
  "neighbors": {
   "name": "CT Insider • Seymour",
   "date": "2014-07-18",
   "url": "https://www.ctinsider.com/connecticut/article/Passing-a-Seymour-school-bus-may-cost-you-big-11367906.php",
   "note": [
    "In 2014, Ansonia already used school bus cameras and Seymour was making plans to use them. This account describes that year.",
    "En 2014, Ansonia ya usaba cámaras en los buses escolares y Seymour planeaba usarlas. El artículo describe lo que pasaba ese año."
   ]
  },
  "riders": {
   "name": "NHTSA • School Bus Safety",
   "date": "",
   "url": "https://www.nhtsa.gov/road-safety/school-bus-safety",
   "note": [
    "Wait at least 10 feet back. Board only after a full stop, an open door and the driver’s signal. Tell the driver about a dropped object. Never try to reach under the bus.",
    "Espera a 10 pies o más del borde de la acera. Sube solo cuando el bus se haya detenido, se abra la puerta y el conductor te dé la señal. Avisa si se te cae algo. Nunca metas la mano debajo del bus."
   ],
   "short": "NHTSA"
  },
  "winter": {
   "name": "NHTSA • Winter Driving",
   "date": "",
   "url": "https://www.nhtsa.gov/winter-driving-tips",
   "note": [
    "Speed and following space in slippery conditions.",
    "Velocidad y distancia de seguridad en superficies resbaladizas."
   ],
   "short": "NHTSA"
  },
  "drive": {
   "name": "Connecticut DMV • Driver’s Manual",
   "date": "",
   "url": "https://portal.ct.gov/dmv/-/media/DMV/DMV-PDFs/Drivers-Manual-English.pdf",
   "note": [
    "See the sections on traffic speed, exit ramps, pedestrian crossings, following distance and driving in rain. Speeds and exit signs in the game are simulations.",
    "Consulta las secciones de velocidad, salidas, pasos peatonales, distancia y lluvia. Las velocidades y los letreros del juego son simulados."
   ],
   "short": "CT DMV"
  },
  "exit": {
   "name": "Connecticut DMV • Parent’s Guide",
   "date": "",
   "url": "https://portal.ct.gov/dmv/-/media/DMV/DMV-PDFs/Howto.pdf#page=20",
   "note": [
    "Highway exit guidance. Leave room, move into the exit lane in advance and continue to the next interchange if you miss it.",
    "Salidas de autopista. Deja espacio, elige el carril con anticipación y sigue hasta la próxima salida si pierdes la tuya."
   ],
   "short": "CT DMV"
  },
  "seat": {
   "name": "Lake Garda School • Bus Safety Rules",
   "date": "2025–26",
   "url": "https://resources.finalsite.net/images/v1754928552/region10ctorg/usy9zedoskuqmvgj8bcr/LGSHandbook2025-2026.pdf#page=14",
   "note": [
    "This Connecticut school handbook recommends sitting down and facing forward on the bus.",
    "Este manual escolar de Connecticut recomienda permanecer sentado y mirar hacia adelante en el bus."
   ],
   "short": "Lake Garda School"
  },
  "look": {
   "name": "NHTSA • Back to School",
   "date": "",
   "url": "https://www.nhtsa.gov/school-bus-safety/keeping-children-safe",
   "note": [
    "At a crossing, look left, right and left once more. Use a crosswalk when available. When leaving the bus, wait for the driver’s signal and cross well in front, never behind.",
    "Antes de cruzar, mira a la izquierda, a la derecha y otra vez a la izquierda. Usa el paso peatonal cuando lo haya. Al bajar del bus, espera la señal del conductor y cruza bien por delante, nunca por detrás."
   ],
   "short": "NHTSA"
  }
 },
 "cards": [
  {
   "id": "hidden",
   "title": [
    "Ball under the bus?",
    "¿Pelota bajo el bus?"
   ],
   "text": [
    "Leave it. Tell the driver.",
    "Déjala ahí. Avisa al conductor."
   ],
   "art": "tip-ball.webp",
   "alt": [
    "A basketball beside a school bus tire.",
    "Una pelota junto a una rueda del bus escolar."
   ],
   "role": "rider",
   "sources": [
    "riders"
   ],
   "verified": "2026-12-23",
   "levels": [
    1
   ],
   "when": [
    "brief",
    "stop"
   ],
   "priority": 9,
   "quiz": {
    "ask": [
     "Your ball rolls under the bus. What do you do?",
     "Tu pelota rueda bajo el bus. ¿Qué haces?"
    ],
    "correct": 1,
    "choices": [
     {
      "label": [
       "Grab it quickly",
       "La saco rápido"
      ],
      "why": [
       "The driver might not see you bend down near the wheel.",
       "El conductor podría no verte si te agachas junto a la rueda."
      ]
     },
     {
      "label": [
       "Tell the driver",
       "Le aviso al conductor"
      ],
      "why": [
       "The driver can help while you stay away from the wheels.",
       "El conductor puede ayudarte mientras tú te mantienes lejos de las ruedas."
      ]
     }
    ]
   }
  },
  {
   "id": "early",
   "title": [
    "Time for school",
    "Hora de ir a clase"
   ],
   "text": [
    "Arrive 5 minutes early.",
    "Llega 5 minutos antes."
   ],
   "art": "tip-early.webp",
   "alt": [
    "An alarm clock next to a packed school bag.",
    "Un despertador junto a una mochila lista."
   ],
   "role": "rider",
   "sources": [
    "riders"
   ],
   "verified": "2026-12-23",
   "levels": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ],
   "when": [
    "bus",
    "rider"
   ],
   "priority": 2,
   "quiz": {
    "ask": [
     "Your bus comes at 8:00. When do you arrive?",
     "El bus llega a las 8:00. ¿A qué hora llegas a la parada?"
    ],
    "correct": 0,
    "choices": [
     {
      "label": [
       "7:55",
       "7:55"
      ],
      "why": [
       "Those five minutes give you time to wait without rushing.",
       "Esos cinco minutos te permiten esperar sin prisas."
      ]
     },
     {
      "label": [
       "8:00",
       "8:00"
      ],
      "why": [
       "If the bus comes a little early, you might have to rush.",
       "Si el bus llega un poco antes, tendrías que darte prisa."
      ]
     },
     {
      "label": [
       "8:05",
       "8:05"
      ],
      "why": [
       "The bus may already be leaving. Never run after it.",
       "Puede que el bus ya se vaya. Nunca corras detrás de él."
      ]
     }
    ]
   }
  },
  {
   "id": "rider",
   "title": [
    "At the bus stop",
    "En la parada"
   ],
   "text": [
    "Wait at least 10 feet from the curb.",
    "Espera a 10 pies o más del borde de la acera."
   ],
   "art": "tip-curb.webp",
   "alt": [
    "A student waits on the grass, well away from the street.",
    "Un niño espera en el césped, lejos de la calle."
   ],
   "role": "rider",
   "sources": [
    "riders"
   ],
   "verified": "2026-12-23",
   "levels": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ],
   "when": [
    "bus",
    "brief",
    "rider"
   ],
   "priority": 5,
   "quiz": {
    "ask": [
     "You see your bus coming. Where do you wait?",
     "Ya viene tu bus. ¿Dónde esperas?"
    ],
    "correct": 1,
    "choices": [
     {
      "label": [
       "Right at the curb",
       "Al borde de la acera"
      ],
      "why": [
       "The bus needs room to pull up beside the curb.",
       "El bus necesita espacio para acercarse a la acera."
      ]
     },
     {
      "label": [
       "10 feet back or more",
       "A 10 pies o más del borde"
      ],
      "why": [
       "That leaves room for the bus to pull in safely.",
       "Así el bus tiene espacio para acercarse sin peligro."
      ]
     }
    ]
   }
  },
  {
   "id": "together",
   "title": [
    "Boarding the bus",
    "Subir al bus"
   ],
   "text": [
    "Wait for the driver’s signal.",
    "Espera la señal del conductor."
   ],
   "art": "tip-wave.webp",
   "alt": [
    "The driver gives a signal through an open bus door.",
    "La conductora hace una señal desde la puerta abierta del bus."
   ],
   "role": "rider",
   "sources": [
    "riders"
   ],
   "verified": "2026-12-23",
   "levels": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ],
   "when": [
    "bus",
    "rider"
   ],
   "priority": 5,
   "quiz": {
    "ask": [
     "The bus stops and the door opens. When do you get on?",
     "El bus para y se abre la puerta. ¿Cuándo subes?"
    ],
    "correct": 0,
    "choices": [
     {
      "label": [
       "When the driver says so",
       "Cuando me den la señal"
      ],
      "why": [
       "The driver checks for traffic before calling you over.",
       "La conductora revisa el tráfico antes de llamarte."
      ]
     },
     {
      "label": [
       "As soon as it opens",
       "En cuanto se abra"
      ],
      "why": [
       "The door can open before the driver is ready for you.",
       "La puerta puede abrirse antes de que la conductora te dé la señal."
      ]
     }
    ]
   }
  },
  {
   "id": "rail",
   "title": [
    "On the steps",
    "En los escalones"
   ],
   "text": [
    "Hold the handrail.",
    "Sujétate del pasamanos."
   ],
   "art": "tip-rail.webp",
   "alt": [
    "A girl holds the rail as she climbs the bus steps.",
    "Una niña se agarra del pasamanos al subir al bus."
   ],
   "role": "rider",
   "sources": [
    "riders"
   ],
   "verified": "2026-12-23",
   "levels": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ],
   "when": [
    "bus",
    "rider"
   ],
   "priority": 4,
   "quiz": {
    "ask": [
     "The bus steps are wet. What do you hold on to?",
     "Los escalones están mojados. ¿De qué te agarras?"
    ],
    "correct": 1,
    "choices": [
     {
      "label": [
       "My friend’s backpack",
       "De la mochila de mi amigo"
      ],
      "why": [
       "A backpack moves with your friend and can throw you off balance.",
       "La mochila se mueve con tu amigo y puedes perder el equilibrio."
      ]
     },
     {
      "label": [
       "The handrail",
       "Del pasamanos"
      ],
      "why": [
       "It gives you a steady grip if your shoe slips.",
       "Te sirve de apoyo si se te resbala el pie."
      ]
     }
    ]
   }
  },
  {
   "id": "seat",
   "title": [
    "On the bus",
    "En el bus"
   ],
   "text": [
    "Stay seated, facing forward.",
    "Quédate en tu asiento mirando al frente."
   ],
   "art": "tip-seat.webp",
   "alt": [
    "Two friends sit facing the front of the bus.",
    "Dos amigos sentados mirando al frente del bus."
   ],
   "role": "rider",
   "sources": [
    "seat",
    "riders"
   ],
   "verified": "2026-12-23",
   "levels": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ],
   "when": [
    "bus",
    "rider"
   ],
   "priority": 3,
   "quiz": {
    "ask": [
     "Your friend waves from the back. The bus is moving. What now?",
     "Un amigo te llama desde atrás. El bus va en marcha. ¿Qué haces?"
    ],
    "correct": 0,
    "choices": [
     {
      "label": [
       "Stay seated",
       "Sigo en mi asiento"
      ],
      "why": [
       "Your seat helps protect you if the bus stops suddenly.",
       "El asiento te ayuda a protegerte si el bus frena de golpe."
      ]
     },
     {
      "label": [
       "Go sit with them",
       "Voy a sentarme con él"
      ],
      "why": [
       "A sudden stop could make you fall in the aisle.",
       "Si el bus frena de golpe, podrías caerte en el pasillo."
      ]
     }
    ]
   }
  },
  {
   "id": "look",
   "title": [
    "Before you cross",
    "Antes de cruzar"
   ],
   "text": [
    "Look left, right, then left again.",
    "Mira a la izquierda, derecha y otra vez a la izquierda."
   ],
   "art": "tip-look.webp",
   "alt": [
    "A student looks left from the sidewalk.",
    "Una estudiante mira a la izquierda desde la acera."
   ],
   "role": "rider",
   "sources": [
    "look",
    "riders"
   ],
   "verified": "2026-12-23",
   "levels": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ],
   "when": [
    "bus",
    "rider"
   ],
   "priority": 4,
   "quiz": {
    "ask": [
     "You reach the crosswalk. What do you do first?",
     "Llegas al paso peatonal. ¿Qué haces primero?"
    ],
    "correct": 1,
    "choices": [
     {
      "label": [
       "Follow the kid ahead",
       "Sigo al niño de adelante"
      ],
      "why": [
       "A car could turn the corner after your friend starts crossing.",
       "Puede doblar un auto después de que tu amigo empiece a cruzar."
      ]
     },
     {
      "label": [
       "Look both ways",
       "Miro a ambos lados"
      ],
      "why": [
       "Cars can come from either direction. Wait for a clear path.",
       "Los autos pueden venir de ambos lados. Espera hasta que puedas cruzar."
      ]
     }
    ]
   }
  },
  {
   "id": "crosswalk",
   "title": [
    "Downtown Derby",
    "En el centro de Derby"
   ],
   "text": [
    "Stop before the crosswalk.",
    "Para antes del paso peatonal."
   ],
   "art": "tip-walk.webp",
   "alt": [
    "A student crosses a downtown street on the white stripes.",
    "Un estudiante cruza la calle por las franjas blancas del paso peatonal."
   ],
   "role": "road",
   "sources": [
    "drive",
    "derby"
   ],
   "verified": "2026-12-23",
   "levels": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ],
   "when": [
    "brief",
    "crossing"
   ],
   "priority": 8,
   "quiz": {
    "ask": [
     "You’re driving in Derby. A kid starts to cross. What do you do?",
     "Conduces en Derby. Un niño empieza a cruzar. ¿Qué haces?"
    ],
    "correct": 0,
    "choices": [
     {
      "label": [
       "Stop and wait",
       "Paro y espero"
      ],
      "why": [
       "Waiting gives the child time to reach the other side.",
       "Así le das tiempo para llegar al otro lado."
      ]
     },
     {
      "label": [
       "Drive around them",
       "Paso por un lado"
      ],
      "why": [
       "A child can stop or turn back without warning.",
       "Un niño puede detenerse o dar la vuelta sin avisar."
      ]
     }
    ]
   }
  },
  {
   "id": "yellow",
   "title": [
    "Flashing yellow?",
    "¿Luces amarillas?"
   ],
   "text": [
    "Slow down. Get ready to stop.",
    "Ve más despacio. Prepárate para parar."
   ],
   "art": "tip-amber.webp",
   "alt": [
    "The yellow lights on the school bus are on.",
    "Las luces amarillas del bus están encendidas."
   ],
   "role": "car",
   "sources": [
    "riders"
   ],
   "verified": "2026-12-23",
   "levels": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ],
   "when": [
    "car",
    "approach"
   ],
   "priority": 5,
   "quiz": {
    "ask": [
     "Yellow lights flash on the bus. What do you do?",
     "Parpadean las luces amarillas del bus. ¿Qué haces?"
    ],
    "correct": 1,
    "choices": [
     {
      "label": [
       "Keep my speed",
       "Mantengo la velocidad"
      ],
      "why": [
       "You might run out of room when the lights turn red.",
       "Al cambiar a rojo, quizá no puedas frenar a tiempo."
      ]
     },
     {
      "label": [
       "Slow down",
       "Bajo la velocidad"
      ],
      "why": [
       "Yellow tells you the bus is about to stop for kids.",
       "El amarillo avisa que el bus está a punto de parar por los niños."
      ]
     },
     {
      "label": [
       "Speed up to pass",
       "Acelero para pasar"
      ],
      "why": [
       "Speeding up leaves less time to stop for a child.",
       "Si aceleras, tendrás menos tiempo para frenar si aparece un niño."
      ]
     }
    ]
   }
  },
  {
   "id": "red",
   "title": [
    "Flashing red?",
    "¿Luces rojas?"
   ],
   "text": [
    "Stop now. Wait while the lights flash.",
    "Para. Espera hasta que se apaguen las luces."
   ],
   "art": "tip-red.webp",
   "alt": [
    "The red lights on the back of the school bus are on.",
    "Las luces rojas de atrás del bus están encendidas."
   ],
   "role": "car",
   "sources": [
    "stop",
    "riders"
   ],
   "verified": "2026-12-23",
   "levels": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ],
   "when": [
    "car",
    "stop"
   ],
   "priority": 9,
   "quiz": {
    "ask": [
     "The bus ahead flashes red. You see no kids. What do you do?",
     "Parpadean las luces rojas. No ves niños. ¿Qué haces?"
    ],
    "correct": 1,
    "choices": [
     {
      "label": [
       "Pass slowly",
       "Paso despacio"
      ],
      "why": [
       "Even at low speed, you might miss a child hidden by the bus.",
       "El bus puede ocultar a un niño que va a cruzar."
      ]
     },
     {
      "label": [
       "Stop and wait",
       "Paro y espero"
      ],
      "why": [
       "A child could step out where you can’t see them.",
       "Podría aparecer un niño que todavía no ves."
      ]
     }
    ]
   }
  },
  {
   "id": "wait",
   "title": [
    "Can I go yet?",
    "¿Ya puedo avanzar?"
   ],
   "text": [
    "Wait until lights stop flashing, the sign folds and the bus moves.",
    "Espera a que se apaguen las luces, guarden la señal y el bus avance."
   ],
   "art": "tip-arm.webp",
   "alt": [
    "A bus stop arm is still out.",
    "La señal de alto del bus sigue extendida."
   ],
   "role": "car",
   "sources": [
    "riders",
    "stop",
    "derby"
   ],
   "verified": "2026-12-23",
   "levels": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ],
   "when": [
    "car",
    "hold"
   ],
   "priority": 7,
   "quiz": {
    "ask": [
     "The last kid gets on. The stop sign is still out. Now what?",
     "Sube el último niño. La señal de alto sigue afuera. ¿Qué haces?"
    ],
    "correct": 0,
    "choices": [
     {
      "label": [
       "Stay stopped",
       "Sigo sin moverme"
      ],
      "why": [
       "Someone else may still be crossing in front of the bus.",
       "Todavía podría haber alguien cruzando delante del bus."
      ]
     },
     {
      "label": [
       "Start moving",
       "Empiezo a avanzar"
      ],
      "why": [
       "Another child might be about to cross.",
       "Otro niño podría estar por cruzar."
      ]
     }
    ]
   }
  },
  {
   "id": "ten",
   "title": [
    "How far back?",
    "¿A qué distancia?"
   ],
   "text": [
    "Stop at least 10 feet away.",
    "Para a 10 pies o más del bus."
   ],
   "art": "tip-ten.webp",
   "alt": [
    "A car has stopped well behind a bus with red lights flashing.",
    "Un auto se detuvo lejos del bus con las luces rojas encendidas."
   ],
   "role": "car",
   "sources": [
    "stop"
   ],
   "verified": "2026-12-23",
   "levels": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ],
   "when": [
    "car",
    "distance"
   ],
   "priority": 8,
   "quiz": {
    "ask": [
     "Red lights flash. How far back do you stop?",
     "¡Luces rojas! ¿A qué distancia paras?"
    ],
    "correct": 2,
    "choices": [
     {
      "label": [
       "3 feet",
       "3 pies"
      ],
      "why": [
       "That puts your car too close to the back of the bus.",
       "Así el auto queda demasiado cerca de la parte trasera del bus."
      ]
     },
     {
      "label": [
       "5 feet",
       "5 pies"
      ],
      "why": [
       "That’s only half the minimum distance in Connecticut.",
       "Eso es solo la mitad de la distancia mínima en Connecticut."
      ]
     },
     {
      "label": [
       "10 feet or more",
       "10 pies o más"
      ],
      "why": [
       "The extra room helps keep the area around the bus clear.",
       "Así queda libre la zona alrededor del bus."
      ]
     }
    ]
   }
  },
  {
   "id": "both",
   "title": [
    "Just painted lines?",
    "¿Solo hay pintura?"
   ],
   "text": [
    "Both directions must stop.",
    "Los autos en ambos sentidos deben parar."
   ],
   "art": "tip-both.webp",
   "alt": [
    "An oncoming school bus across two painted yellow lines.",
    "Un bus escolar de frente al otro lado de dos líneas amarillas pintadas."
   ],
   "role": "car",
   "sources": [
    "stop"
   ],
   "verified": "2026-12-23",
   "levels": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ],
   "when": [
    "car",
    "opposite"
   ],
   "priority": 7,
   "quiz": {
    "ask": [
     "The bus across the painted lines flashes red. What do you do?",
     "El bus de enfrente tiene luces rojas. Solo hay líneas. ¿Qué haces?"
    ],
    "correct": 0,
    "choices": [
     {
      "label": [
       "Stop on my side",
       "Paro en mi carril"
      ],
      "why": [
       "Paint can’t keep a child from crossing into your lane.",
       "Una línea pintada no impide que un niño cruce a tu carril."
      ]
     },
     {
      "label": [
       "Keep driving",
       "Sigo manejando"
      ],
      "why": [
       "A painted line won’t protect a child crossing the road.",
       "Una línea pintada no protege al niño que cruza la calle."
      ]
     }
    ]
   }
  },
  {
   "id": "median",
   "title": [
    "Bus beyond the wall?",
    "¿El bus está tras el muro?"
   ],
   "text": [
    "Keep going only if it’s safe.",
    "Sigue solo si es seguro."
   ],
   "art": "tip-island.webp",
   "alt": [
    "A solid concrete barrier separates your lane from an oncoming bus.",
    "Un muro de concreto separa tu carril del bus que viene de frente."
   ],
   "role": "car",
   "sources": [
    "stop"
   ],
   "verified": "2026-12-23",
   "levels": [
    3,
    4,
    5,
    6,
    7
   ],
   "when": [
    "car",
    "divided"
   ],
   "priority": 10,
   "quiz": {
    "ask": [
     "A wall divides the highway. Must you stop for this bus?",
     "Un muro te separa de este bus. ¿Debes parar por él?"
    ],
    "correct": 1,
    "choices": [
     {
      "label": [
       "Yes, always",
       "Sí, siempre"
      ],
      "why": [
       "This highway has a wall between directions. The stop applies on the bus’s side.",
       "En esta carretera hay un muro entre los dos sentidos. Se para del lado del bus."
      ]
     },
     {
      "label": [
       "No, if my side is clear",
       "No, si mi lado está libre"
      ],
      "why": [
       "The wall separates traffic. Drivers on the bus’s side still have to stop.",
       "El muro separa el tráfico. Los autos del lado del bus sí deben parar."
      ]
     }
    ]
   }
  },
  {
   "id": "corner",
   "title": [
    "Kids getting off?",
    "¿Están bajando niños?"
   ],
   "text": [
    "Wait while kids get on or off.",
    "Espera mientras suban o bajen niños."
   ],
   "art": "tip-corner.webp",
   "alt": [
    "A boy steps down from a stopped bus.",
    "Un niño baja de un bus detenido."
   ],
   "role": "car",
   "sources": [
    "stop"
   ],
   "verified": "2026-12-23",
   "levels": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ],
   "when": [
    "car",
    "turning"
   ],
   "priority": 6,
   "quiz": {
    "ask": [
     "Kids are getting off the bus. Can you turn toward it?",
     "Los niños bajan del bus. ¿Puedes girar hacia él?"
    ],
    "correct": 1,
    "choices": [
     {
      "label": [
       "Yes, very slowly",
       "Sí, muy despacio"
      ],
      "why": [
       "Even a slow turn could put you in a child’s path.",
       "Aunque gires despacio, podrías cruzarte en el camino de un niño."
      ]
     },
     {
      "label": [
       "No, I’ll wait",
       "No, espero"
      ],
      "why": [
       "A rider may step into the road just as you turn.",
       "Un pasajero podría salir a la calle justo cuando giras."
      ]
     }
    ]
   }
  },
  {
   "id": "turnpike",
   "title": [
    "Route 8 to Derby",
    "Ruta 8 a Derby"
   ],
   "text": [
    "Get into the exit lane early.",
    "Entra al carril de salida con tiempo."
   ],
   "art": "tip-exit.webp",
   "alt": [
    "A right-hand exit leads toward town.",
    "La salida a la derecha lleva a la ciudad."
   ],
   "role": "car",
   "sources": [
    "exit",
    "drive"
   ],
   "verified": "2026-12-23",
   "levels": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ],
   "when": [
    "highway",
    "exit"
   ],
   "priority": 6,
   "quiz": {
    "ask": [
     "You’re taking the Derby exit. When should you move right?",
     "Vas a salir hacia Derby. ¿Cuándo te pasas a la derecha?"
    ],
    "correct": 0,
    "choices": [
     {
      "label": [
       "Early, when it’s clear",
       "Con tiempo, si hay espacio"
      ],
      "why": [
       "You have time to signal, check for cars and move over safely.",
       "Así tienes tiempo de poner la direccional y ver si hay autos."
      ]
     },
     {
      "label": [
       "At the last second",
       "En el último segundo"
      ],
      "why": [
       "A sudden move could cut off a car. If you miss it, take the next exit.",
       "Podrías cerrarle el paso a otro auto. Si pierdes la salida, toma la siguiente."
      ]
     }
    ]
   }
  },
  {
   "id": "rain",
   "title": [
    "Rainy day?",
    "¿Está lloviendo?"
   ],
   "text": [
    "Leave more space in the rain.",
    "Deja más espacio cuando llueva."
   ],
   "art": "tip-rain.webp",
   "alt": [
    "A wide gap between cars on a wet road.",
    "Dos autos mantienen la distancia en una carretera mojada."
   ],
   "role": "road",
   "sources": [
    "drive"
   ],
   "verified": "2026-12-23",
   "levels": [
    3,
    4
   ],
   "when": [
    "brief",
    "weather"
   ],
   "priority": 10,
   "quiz": {
    "ask": [
     "It starts pouring. How much room do you leave ahead?",
     "Llueve. ¿Cuánto espacio dejas delante?"
    ],
    "correct": 2,
    "choices": [
     {
      "label": [
       "Less than usual",
       "Menos de lo normal"
      ],
      "why": [
       "If the car ahead brakes, you may slide too close.",
       "Si el auto de adelante frena, podrías resbalar y acercarte demasiado."
      ]
     },
     {
      "label": [
       "The usual gap",
       "Lo de siempre"
      ],
      "why": [
       "The same gap may be too small on a wet road.",
       "La distancia de siempre puede ser insuficiente en una calle mojada."
      ]
     },
     {
      "label": [
       "More than usual",
       "Más de lo normal"
      ],
      "why": [
       "It takes longer to stop on a wet road.",
       "En una calle mojada necesitas más espacio para frenar."
      ]
     }
    ]
   }
  },
  {
   "id": "snow",
   "title": [
    "Driving in snow",
    "Al conducir con nieve"
   ],
   "text": [
    "Slow down on snowy roads.",
    "Ve más despacio en la nieve."
   ],
   "art": "tip-snow.webp",
   "alt": [
    "A yellow bus on a snowy road.",
    "Un bus amarillo en una carretera nevada."
   ],
   "role": "road",
   "sources": [
    "winter"
   ],
   "verified": "2026-12-23",
   "levels": [
    5,
    6,
    7
   ],
   "when": [
    "brief",
    "weather"
   ],
   "priority": 10,
   "quiz": {
    "ask": [
     "Snow covers the road. You’re running late. What do you do?",
     "La calle está nevada y vas tarde. ¿Qué haces?"
    ],
    "correct": 0,
    "choices": [
     {
      "label": [
       "Drive more slowly",
       "Manejo más despacio"
      ],
      "why": [
       "Going slowly gives you more time to brake before the next stop.",
       "Ir despacio te da más tiempo para frenar antes de la próxima parada."
      ]
     },
     {
      "label": [
       "Keep my usual speed",
       "Voy como siempre"
      ],
      "why": [
       "Snow makes it harder to stop at your usual speed.",
       "Tu velocidad normal puede ser excesiva si las ruedas resbalan en la nieve."
      ]
     }
    ]
   }
  },
  {
   "id": "ice",
   "title": [
    "Ice on the road?",
    "¿Hielo en la calle?"
   ],
   "text": [
    "Slow down before the ice.",
    "Baja la velocidad antes del hielo."
   ],
   "art": "tip-ice.webp",
   "alt": [
    "A tire rolls over shiny ice.",
    "Una rueda pasa sobre hielo brillante."
   ],
   "role": "road",
   "sources": [
    "winter",
    "drive"
   ],
   "verified": "2026-12-23",
   "levels": [
    6,
    7
   ],
   "when": [
    "brief",
    "weather"
   ],
   "priority": 11,
   "quiz": {
    "ask": [
     "There’s ice on the road ahead. When do you slow down?",
     "Ves hielo en la calle. ¿Cuándo bajas la velocidad?"
    ],
    "correct": 1,
    "choices": [
     {
      "label": [
       "Once I’m on the ice",
       "Ya sobre el hielo"
      ],
      "why": [
       "It’s harder to slow down once your tires start sliding.",
       "Es más difícil frenar cuando las ruedas ya resbalan."
      ]
     },
     {
      "label": [
       "Before I reach it",
       "Antes de llegar al hielo"
      ],
      "why": [
       "Tires grip the road better before they reach the ice.",
       "Las ruedas se agarran mejor a la calle antes de llegar al hielo."
      ]
     }
    ]
   }
  },
  {
   "id": "evidence",
   "title": [
    "Bus cameras",
    "Cámaras del bus"
   ],
   "text": [
    "Use the game’s bus camera.",
    "Usa la cámara del bus del juego."
   ],
   "art": "tip-camera.webp",
   "alt": [
    "A school bus camera with a red car reflected in the lens.",
    "La cámara del bus refleja un auto rojo en la lente."
   ],
   "role": "bus",
   "sources": [
    "cam",
    "derby",
    "vote",
    "shelton",
    "neighbors"
   ],
   "verified": "2026-12-23",
   "levels": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ],
   "when": [
    "bus",
    "photo"
   ],
   "priority": 7,
   "quiz": {
    "ask": [
     "A car passes your stopped bus. Which camera do you use in the game?",
     "Un auto rebasa tu bus detenido. ¿Qué cámara usas en el juego?"
    ],
    "correct": 0,
    "choices": [
     {
      "label": [
       "The bus camera",
       "La cámara del bus"
      ],
      "why": [
       "The built-in camera can record the car’s plate. Keep your phone away.",
       "La cámara del bus puede captar la placa del auto. Deja guardado el teléfono."
      ]
     },
     {
      "label": [
       "My phone",
       "Mi teléfono"
      ],
      "why": [
       "Using a phone takes your eyes off the kids at the stop.",
       "Mirar el teléfono te distrae de los niños que están en la parada."
      ]
     }
    ]
   }
  },
  {
   "id": "municipal",
   "title": [
    "Saving for a bike",
    "Ahorros para una bici"
   ],
   "text": [
    "Stop for the flashing red lights.",
    "Para cuando parpadeen las luces rojas."
   ],
   "art": "tip-ticket.webp",
   "alt": [
    "A piggy bank with stacks of coins.",
    "Una alcancía con monedas."
   ],
   "role": "car",
   "sources": [
    "cam",
    "stop",
    "act",
    "shelton"
   ],
   "verified": "2026-12-23",
   "levels": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ],
   "when": [
    "fine",
    "car"
   ],
   "priority": 8,
   "quiz": {
    "ask": [
     "You saved $250 for a bike. The bus flashes red. What now?",
     "Ahorraste $250 para una bici. El bus parpadea en rojo. ¿Qué haces?"
    ],
    "correct": 1,
    "choices": [
     {
      "label": [
       "Pass if it looks clear",
       "Paso si no veo a nadie"
      ],
      "why": [
       "The bus can hide a child. A $250 camera fine could cost you the bike.",
       "El bus puede ocultar a un niño. Una multa de $250 podría costarte la bici."
      ]
     },
     {
      "label": [
       "Stop and wait",
       "Paro y espero"
      ],
      "why": [
       "You protect kids and avoid a possible $250 camera fine.",
       "Proteges a los niños y evitas una posible multa de $250 por cámara."
      ]
     }
    ]
   }
  }
 ]
};
