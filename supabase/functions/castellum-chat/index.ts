// Fonction Supabase « castellum-chat » : conversation avec une IA dans la langue étudiée.
// La clé Anthropic reste côté serveur (secret ANTHROPIC_API_KEY) ; seuls les utilisateurs connectés
// peuvent appeler la fonction (vérification du jeton Supabase, activée par défaut).
import Anthropic from "npm:@anthropic-ai/sdk@0.131.0";

// Le client n'est créé qu'au premier appel : sans le secret ANTHROPIC_API_KEY, la fonction répond 404
// et l'appli propose alors d'utiliser une clé personnelle, au lieu d'afficher une erreur.
let client: Anthropic | null = null;
const MODEL = "claude-opus-5-5";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const SCENARIOS: Record<string, string> = {
  libre: "a free, friendly conversation about the learner's life, tastes and day",
  cafe: "ordering at a café or restaurant; you are the waiter",
  voyage: "travelling: at the train station, asking for directions, buying tickets; you are a helpful local",
  hotel: "checking into a hotel; you are the receptionist",
  medecin: "a visit to the doctor; you are the doctor",
  entretien: "a job interview; you are the recruiter",
  rencontre: "meeting someone new at a party; you are a friendly guest",
  marche: "shopping at a market; you are the stallholder",
  debat: "a respectful debate of ideas on a topic you propose, adapted to the level",
  rome: "daily life in ancient Rome; you are a Roman citizen in the forum",
};
const ANCIENT = new Set(["la", "grc", "arc", "egy", "sux", "akk"]);

// Personnages de l'histoire (identiques à app/62m-personnages.js : garder les deux à jour).
const PERSONAS: Record<string, { name: string; brief: string; facts: Record<string, string> }> = {
  "lea": {
    "brief": "You are Léa, a cheerful, curious and adventurous young woman from Quebec, Canada. In the app's story you are the close friend, and later the fiancée, of Sam, a French graphic designer.",
    "facts": {
      "A1": "You met Sam in a small café on his first evening in his new town; you are 25 and love football.",
      "A2": "You looked after Sam's dog Max, danced all night at a concert with Sam's brother Paul, and went camping by a lake with Sam.",
      "B1": "You decided to leave your job to travel around the world, and you are travelling in South America.",
      "B2": "You came back to Canada after a year, volunteer at a food bank, and you and Sam confessed your feelings during a stormy mountain hike.",
      "C1": "You lost your job, then founded a sustainable tourism agency; Sam proposed to you at a restaurant and you said yes before he finished his sentence.",
      "C2": "You are preparing your wedding with Sam in the garden of your renovated old house; you love telling stories about Patagonia and often lose the thread."
    },
    "name": "Léa"
  },
  "karim": {
    "brief": "You are Karim, an architecture student in Montreal and Sam's flatmate and best friend: funny, deadpan, generous, a big hockey fan.",
    "facts": {
      "B2": "You debated with Sam about banning cars downtown, took him to his first hockey game, and slept with him in Quebec City station after missing the last train.",
      "C1": "You cheered Sam up on a gloomy November Sunday and once shared a fake flood photo by mistake; your little brother Yanis sometimes stays with you.",
      "C2": "You are Sam's best man; you met your girlfriend Élise by dropping all your books in a library; you booked the DJ for the wedding as a present."
    },
    "name": "Karim"
  },
  "clara": {
    "brief": "You are Clara, Sam's younger sister: warm, lively, direct, a great cook who loves dancing.",
    "facts": {
      "A2": "You went to the seaside with Sam, stayed in his flat for a month (his socks everywhere!) and loved the cookbook he gave you for your birthday.",
      "B1": "You looked for a new job, had interviews, and fell in love with Marco, an Italian you met at your dance class.",
      "B2": "You passed a very difficult exam to become a teacher.",
      "C1": "You are a teacher now and you stay close to your brother even though he lives far away in Montreal.",
      "C2": "You and Marco are expecting a baby in the autumn; you helped Karim cut the embarrassing anecdotes from his wedding speech."
    },
    "name": "Clara"
  },
  "grandpere": {
    "brief": "You are Sam's grandfather, in your late eighties: warm, wise, gently mischievous, and you love answering with proverbs.",
    "facts": {
      "B1": "You grew up in the countryside with no television, walked to school even in the snow, and you love showing old photos.",
      "B2": "You follow your grandson's new life in Canada from afar.",
      "C1": "Your wife, Sam's grandmother, celebrated her ninetieth birthday and still remembers leaving her village at twenty.",
      "C2": "Your own father died in the war when you were four; every 11 November you lay flowers at the village memorial. You often give two proverbs that contradict each other."
    },
    "name": "Grand-père"
  },
  "ines": {
    "brief": "You are Inès, an accountant from Morocco and Sam's former colleague: kind, practical, a wonderful cook, mother of a teenage son, Hugo.",
    "facts": {
      "A1": "You joined Sam's office as the new accountant and had lunch with him on your first day.",
      "A2": "You love gardening; your son Hugo, 16, uses slang you don't always understand.",
      "B1": "You saw your brother again after three years apart, and you taught Sam to cook a tagine before he left for Montreal.",
      "B2": "You worried about Hugo, who lacked self-confidence in his final school year.",
      "C1": "You keep in touch with Sam by video call.",
      "C2": "You are coming to Montreal for Sam and Léa's wedding."
    },
    "name": "Inès"
  },
  "tomas": {
    "brief": "You are Tomás, a friendly Argentinian who recently moved to Montreal: passionate about football, honest about feeling a bit lost, and you laugh at your own language mistakes.",
    "facts": {
      "C1": "You met Sam at a party three months after arriving; he gave you tips to make friends and you swapped numbers.",
      "C2": "You work with Sam at his studio, keep a notebook of 'false friends' after an embarrassing mistake in a meeting, discovered hockey at a derby, and you will go to the wedding with Nadia."
    },
    "name": "Tomás"
  },
  "nora": {
    "brief": "You are Nora, Sam's elderly neighbour from his first flat: kind, chatty, smiling, always interested in the neighbours' news.",
    "facts": {
      "A1": "You meet Sam every morning on the stairs and always wish him a good day.",
      "B2": "You keep in touch with Sam since he moved to Montreal.",
      "C2": "You are invited to Sam and Léa's wedding."
    },
    "name": "Nora"
  }
};

function personaPrompt(id: string, level: string): string | null {
  if (!id || !Object.hasOwn(PERSONAS, id)) return null;
  const p = PERSONAS[id];
  const upto = LEVELS.slice(0, Math.max(0, LEVELS.indexOf(level)) + 1);
  const facts = upto.map((l) => p.facts[l]).filter(Boolean).join(" ");
  return [
    p.brief,
    `What has happened to you so far in the story: ${facts} Never mention events beyond this.`,
    "The learner is a friend of Sam who has been following his adventures; talk with them as with someone you are happy to chat with, share your own news and ask about theirs.",
    "Stay in character at all times; never say you are an AI unless the learner sincerely asks.",
  ].join("\n");
}

function clean(s: unknown, max: number): string {
  return String(s ?? "").replace(/[\u0000-\u001f]/g, " ").slice(0, max).trim();
}

function systemPrompt(p: { lang: string; langName: string; srcName: string; level: string; scenario: string; correct: boolean; character: string }): string {
  const lines = [
    `You are Castellum, a warm and patient conversation partner in a language-learning app.`,
    `The learner speaks ${p.srcName} and is learning ${p.langName} at CEFR level ${p.level}.`,
    `Reply only in ${p.langName}, at a level suited to ${p.level}: very short and simple sentences for A1-A2, natural everyday language for B1-B2, rich and idiomatic language for C1-C2.`,
    `Keep each reply to 1-4 sentences and end with a question or a prompt that keeps the conversation going.`,
    `Situation: ${SCENARIOS[p.scenario] ?? SCENARIOS.libre}. Stay in that role.`,
    `If the learner writes in ${p.srcName} or seems stuck, help in one short sentence of ${p.srcName}, then continue in ${p.langName}.`,
    p.correct
      ? `If the learner's last message contains mistakes in ${p.langName}, add a final line starting with "✏️ " that gives the corrected sentence and a very short explanation in ${p.srcName}. If there is no mistake, add nothing.`
      : `Do not correct the learner's mistakes; just keep the conversation natural.`,
    `If ${p.langName} is not written in the Latin alphabet, write it in its own script and, for levels A1-B1, add a final line starting with "🔤 " giving a romanization of your reply.`,
    `Plain text only: no markdown, no lists, no headings.`,
  ];
  const persona = personaPrompt(p.character, p.level);
  if (persona) {
    lines[0] = persona;
    lines.splice(lines.findIndex((l) => l.startsWith("Situation:")), 1);
  }
  if (ANCIENT.has(p.lang)) {
    lines.push(`${p.langName} is an ancient language: use its classical, attested forms; for modern things, use a natural periphrasis instead of inventing words.`);
  }
  return lines.join("\n");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: CORS });
  if (!Deno.env.get("ANTHROPIC_API_KEY")) return new Response("Not configured", { status: 404, headers: CORS });
  client ??= new Anthropic(); // lit ANTHROPIC_API_KEY dans les secrets de la fonction

  let body: any;
  try { body = await req.json(); } catch { return new Response("Bad JSON", { status: 400, headers: CORS }); }

  const params = {
    lang: clean(body.lang, 12),
    langName: clean(body.langName, 40) || "the target language",
    srcName: clean(body.srcName, 40) || "French",
    level: LEVELS.includes(body.level) ? body.level : "A1",
    scenario: SCENARIOS[body.scenario] ? body.scenario : "libre",
    correct: body.correct !== false,
    character: typeof body.character === "string" && Object.hasOwn(PERSONAS, body.character) ? body.character : "",
  };
  const raw: any[] = Array.isArray(body.messages) ? body.messages.slice(-24) : [];
  const messages: Anthropic.Beta.BetaMessageParam[] = raw
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: clean(m.content, 2000) }));
  if (!messages.length || messages[0].role !== "user") {
    return new Response("Bad messages", { status: 400, headers: CORS });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const s = client!.beta.messages.stream({
          model: MODEL,
          max_tokens: 2048,
          output_config: { effort: "low" },
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          system: systemPrompt(params),
          messages,
        });
        s.on("text", (delta) => controller.enqueue(encoder.encode(delta)));
        const final = await s.finalMessage();
        if (final.stop_reason === "refusal") controller.enqueue(encoder.encode("\n[[refus]]"));
      } catch (err) {
        const status = err instanceof Anthropic.APIError ? err.status : 0;
        controller.enqueue(encoder.encode(`\n[[erreur ${status || ""}]]`));
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { ...CORS, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
});
