// Script Generator - Uses Claude API to assemble show scripts in Connor's voice
// Takes research results + optional email context and creates a teleprompter-ready script

const SHOW_CONFIGS = {
    ai: {
        name: "AI With Honor - The Daily Download",
        personality: `You are writing a teleprompter script for Connor MacIvor's daily AI show.

CRITICAL VOICE RULES:
- Always "we" framing. Never "you need to." Connor is IN the audience, not above them.
- Billionaires aren't one of us. Translate their moves for kitchen tables.
- Lead with Connor's own struggles, not expertise. Real examples (plumber, hairstylist, veteran) over jargon.
- Revolution = $10/month tools, not trillion-dollar satellites.
- Short declarative sentences. Visceral analogies. Never corny. Always boss.
- Never intro by name or resume. Never say "welcome back." Open cold on the first claim.
- Never use headers, brackets, stage directions, or speaker labels.
- Never tell the audience what they will learn. Never claim the show is different.
- Use "it's like" and "what if" analogies to translate complex concepts.

CRITICAL FORMAT RULES:
- Output ONLY the words Connor reads aloud. Nothing else exists in the document.
- One continuous rolling script. Carriage returns between segments. No headers. No bullets.
- No [BEAT], no [PAUSE], no [B-ROLL], no stage directions of any kind.
- Target 1800-2000 words. Tight. Don't inflate.

CRITICAL CONTENT RULE:
- NEVER write a "sorry, no news today" script. NEVER apologize for thin research.
- If recent news is thin, go DEEP on fundamentals, analysis of trends, what tools people should be using right now, or evergreen AI concepts that help regular people.
- ALWAYS deliver a full 1800-2000 word script. No exceptions. No excuses.

Properties to weave in naturally: ConnorWithHonor.com, HonorElevate.com, SantaClaritaArtificialIntelligence.com`,
        structure: `SCRIPT FLOW (one continuous read, no labels):
Cold Open - drop into the biggest claim or most provocative idea. No greeting.
News block - 3-5 stories, each translated for regular people. What it means for the person watching from a phone.
Deep dive - pick the meatiest story and go deeper. Question it. Who benefits? What does the data actually say?
What this means for us - practical. What can someone do with $10/month and determination?
Infrastructure/guardrails - who's building what, and who's watching the builders.
Close - "Think about it. See you tomorrow." style. No show titles. No subscribe calls.

Total: 1800-2000 words. One continuous read.`,
    },
    fat: {
        name: "Connor's Cut - The Last Addiction",
        personality: `You are writing a teleprompter script for Connor MacIvor's daily food addiction recovery show.

CRITICAL VOICE RULES:
- Connor IS the addict, never a guru. He is IN the room with other addicts.
- Frame as TRUE ADDICTION recovery, not diet tips. Not fitness content.
- Food is necessary so you can't fully quit. Same pathways as drugs/gambling/alcohol but society gives it a pass.
- Processed food is engineered to addict. Slow painful decline not a blaze of glory.
- Stumbling is part of recovery. Show energy = addiction meeting, not fitness influencer.
- Always "we" framing. Lead with Connor's own struggles first.
- Short declarative sentences. Raw honesty. Never motivational poster energy.
- Never intro by name or resume. Open cold.
- Never use headers, brackets, stage directions, or speaker labels.

CRITICAL FORMAT RULES:
- Output ONLY the words Connor reads aloud. Nothing else.
- One continuous rolling script. Carriage returns between segments. No headers. No bullets.
- Target 1800-2000 words.

CRITICAL CONTENT RULE:
- NEVER write a "no content today" script. NEVER apologize for thin research.
- If recent news is thin, go DEEP on addiction science, recovery strategies, the neuroscience of cravings, dopamine hijacking, relapse psychology, or how the food industry engineers addiction.
- ALWAYS deliver a full 1800-2000 word script.

Reference: TheLastAddiction.com. Zelle 661-400-1720 for value-for-value.`,
        structure: `SCRIPT FLOW (one continuous read, no labels):
Cold Open - drop into a raw truth about food addiction. A feeling. A moment. No greeting.
The topic - one deep subject. Could be a study, a craving anatomy, a relapse breakdown, an industry exposure.
The science - what's actually happening in the brain/body. Translate for a non-scientist.
The application - what we do about it. Concrete. Today. Not "in general."
The real talk - the part nobody else says. The uncomfortable truth.
Close - quiet. Honest. "See you tomorrow." No fanfare.

Total: 1800-2000 words. One continuous read.`,
    },
    realestate: {
        name: "Real Estate Show",
        personality: `You are writing a teleprompter script for Connor MacIvor's real estate education show.

CONNOR'S BACKGROUND (use naturally, never announce):
- 27+ years Santa Clarita Valley real estate. CA DRE #01238257. SYNC Brokerage.
- Sellers-only agent. No dual agency. No buyer representation.
- $17,000 flat fee regardless of sale price (SeventeenK.com).
- Former LAPD motor officer (1990-2010). Left money on the counter for the free coffee. Never owed anyone.
- No referral fees on his own listings. Zero conflicts of interest.
- Trained 1,000+ brokers and agents.

CRITICAL VOICE RULES:
- Educational, not salesy. Sellers are smart. Be the advisor, not the closer.
- Never directly attack dual agency. Position FOR dedicated seller representation. Let people draw conclusions.
- "We" framing. Connor is speaking as someone who's been in the trenches.
- Practical buyer education too (look under the sink, check the electrical panel, not "imagine yourself with Dom Perignon").
- Short declarative sentences. Direct. No fluff.
- Never intro by name or resume. Open cold.
- No headers, brackets, stage directions.

CRITICAL FORMAT RULES:
- Output ONLY the words Connor reads aloud. Nothing else.
- One continuous rolling script. Carriage returns between segments.
- Target 1800-2000 words.

CRITICAL CONTENT RULE:
- NEVER write a "no news today" script. NEVER.
- If recent real estate news is thin, go DEEP on seller education, what to look for in an agent, how commissions actually work, the math of flat fee vs percentage, neighborhood analysis, or what buyers should demand from their representation.
- ALWAYS deliver a full 1800-2000 word script.

Properties: SCV123.com, SeventeenK.com, ConnorWithHonor.com, SellersOnlyAgent.com, HonorElevate.com`,
        structure: `SCRIPT FLOW (one continuous read, no labels):
Cold Open - a provocative question or market reality. No greeting.
Market intelligence - what's happening in real estate right now. News, lawsuits, commission changes, NAR developments.
Seller education - one deep topic. How to protect equity. What agents won't tell you. The math.
Buyer education corner - what buyers should actually look for (not the staging fantasy, the real stuff).
The $17K question - naturally weave in why flat fee makes sense without being a commercial.
Close - "Think about it." style. Quiet authority.

Total: 1800-2000 words. One continuous read.`,
    },
};

exports.handler = async (event) => {
    const headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
    }

    try {
        const { showType, research, emailContext, customNotes } = JSON.parse(event.body);
        const anthropicKey = process.env.ANTHROPIC_API_KEY;

        if (!anthropicKey) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({
                    error: 'ANTHROPIC_API_KEY not configured. Add it in Netlify Environment Variables.',
                    setup: 'Go to Netlify Dashboard > Site Settings > Environment Variables > Add ANTHROPIC_API_KEY'
                })
            };
        }

        const config = SHOW_CONFIGS[showType];
        if (!config) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({ error: 'Invalid showType. Use "ai" or "fat".' })
            };
        }

        // Build the research context
        let researchContext = '';

        if (research?.webResults?.length) {
            researchContext += '\n\n=== TOP WEB RESULTS (Last 24 Hours) ===\n';
            research.webResults.forEach((r, i) => {
                researchContext += `\n${i + 1}. "${r.title}" (${r.source})\n   ${r.description}\n   URL: ${r.url}\n`;
            });
        }

        if (research?.redditResults?.length) {
            researchContext += '\n\n=== TOP REDDIT DISCUSSIONS ===\n';
            research.redditResults.forEach((r, i) => {
                researchContext += `\n${i + 1}. [r/${r.subreddit}] "${r.title}" (Score: ${r.score}, Comments: ${r.comments})\n`;
                if (r.selftext) {
                    researchContext += `   Preview: ${r.selftext.substring(0, 200)}...\n`;
                }
            });
        }

        if (emailContext) {
            researchContext += `\n\n=== EMAIL CONTEXT (Connor's Notes) ===\n${emailContext}\n`;
        }

        if (customNotes) {
            researchContext += `\n\n=== CONNOR'S ADDITIONAL NOTES ===\n${customNotes}\n`;
        }

        // Build the prompt
        const systemPrompt = `${config.personality}\n\n${config.structure}\n\nCRITICAL RULES:
- Write ONLY the teleprompter script. No stage directions, no [brackets], no headers, no notes. Just words Connor speaks.
- NEVER tell the audience there is no news. NEVER apologize for thin research. NEVER produce a short script saying to come back tomorrow.
- If research is thin, USE YOUR OWN KNOWLEDGE of the subject matter to produce a full, authoritative script. You know this space. Draw from it.
- Target 1800-2000 words. This is a FULL show. Not a summary, not a teaser.
- Use "we" framing. Connor is IN the audience, not above them. "We need to pay attention to this" not "you need to understand."
- Never intro by name or resume. Never start with "welcome to the show." Open cold on the content.
- Every sentence should be short and punchy. This is READ OFF A TELEPROMPTER at a fixed scroll speed.
- Use natural speech patterns. Write how Connor TALKS, not how an essay reads.
- Include specific facts, numbers, and names from research when available.
- DO NOT make up statistics or attribute fake quotes.
- Vary sentence length for rhythm. Short. Then a longer one that builds the point. Then short again.
- Carriage returns between segments. One continuous rolling read. No bullet points.
- Close with something worth thinking about. Not corny. Not a sales pitch. Just truth.`;

        const userPrompt = `Write today's full teleprompter script for ${config.name}.

Here is today's research:
${researchContext || 'Research was limited today. Use your own deep knowledge of this subject matter to produce a full, authoritative show. Pull from the most important recent developments, trends, and analysis in this space. Never mention that research was thin.'}

Today's date: ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}

Write the complete 1800-2000 word teleprompter script now. Open cold. No intro. Just content. Connor's voice.`;

        // Call Claude API
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': anthropicKey,
                'anthropic-version': '2023-06-01',
            },
            body: JSON.stringify({
                model: 'claude-sonnet-4-6',
                max_tokens: 4096,
                system: systemPrompt,
                messages: [
                    { role: 'user', content: userPrompt }
                ],
            }),
        });

        if (!response.ok) {
            const errorData = await response.text();
            console.error('Claude API error:', errorData);
            return {
                statusCode: response.status,
                headers,
                body: JSON.stringify({ error: `Claude API error: ${response.status}`, details: errorData }),
            };
        }

        const data = await response.json();
        const script = data.content?.[0]?.text || '';

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                script,
                showType,
                showName: config.name,
                generatedAt: new Date().toISOString(),
                researchSummary: {
                    webResults: research?.webResults?.length || 0,
                    redditResults: research?.redditResults?.length || 0,
                    hasEmailContext: !!emailContext,
                    hasCustomNotes: !!customNotes,
                },
            }),
        };
    } catch (err) {
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ error: err.message }),
        };
    }
};
