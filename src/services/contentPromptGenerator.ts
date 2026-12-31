export type ContentAgentMode =
  | 'self-voice-local'
  | 'local-json'
  | 'cloud-autonomous'
  | 'notebooklm-voice-local'
  | 'notebooklm-voice-cloud';
export type ContentVisualMode = 'motion-graphics' | 'native-video' | 'editorial-svg';
export type ContentTone = 'analytical' | 'contrarian' | 'storytelling';
export type ContentBatchMode = 'combined' | 'per-chapter';

export interface ContentPromptOptions {
  upstreamRepo: string;
  forkRepo: string;
  bookSlug: string;
  bookTitle: string;
  selectedChapters: string[];
  agentMode: ContentAgentMode;
  visualMode: ContentVisualMode;
  tone: ContentTone;
  batchMode: ContentBatchMode;
  includeCaptions: boolean;
  extraNotes: string;
}

const TONE_LABELS: Record<ContentTone, string> = {
  analytical: 'تحلیلی، شفاف و صمیمی (آموزشی و قابل‌فهم در اولین شنیدن)',
  contrarian: 'چالشی و خلاف جریان (با قلاب تیز و پرسش تکان‌دهنده)',
  storytelling: 'داستان‌گو و روایی (جذاب، محاوره‌ایِ شیک و درگیرکننده)',
};

const VISUAL_INSTRUCTIONS_LOCAL: Record<ContentVisualMode, string> = {
  'motion-graphics':
    'موشن‌گرافیک ادیتوریال و رنگی در Remotion (الهام‌گرفته از سبک مینیمالِ داده‌محور بدون کادرهای شلوغ و بدون عکس AI): برای هر سکانس (`hook`، هر `scene` و `outro`) آبجکت `visual` را متنوع با ماژول‌های بصری موتور مطابق `docs/REEL_SCHEMA.md` پر کن و یک پالت رنگی شیک و مناسب معرفی کتاب (پس‌زمینه تیره + دو رنگ مکمل زنده، نه سیاه‌وسفید) در `theme` انتخاب کن.',
  'native-video':
    'در کنار آبجکت `visual`، برای هر سکانس `mediaType: "video"` و `mediaPrompt` دقیق (۵ تا ۱۰ ثانیه، ۹:۱۶، بدون متن) بنویس.',
  'editorial-svg':
    'در کنار آبجکت `visual`، برای هر سکانس تصویرسازی برداری ادیتوریال SVG (`viewBox="0 0 1080 1920"`) بساز و مستقیم در `workspace/<book>/content/media/` کامیت کن.',
};

const VISUAL_INSTRUCTIONS_CLOUD: Record<ContentVisualMode, string> = {
  'motion-graphics':
    'موشن‌گرافیک ادیتوریال، مینیمال و رنگی (الهام‌گرفته از ویدیوهای داده‌محور وایرال با نمودارهای زنده، صحنه‌های برداری متحرک و تایپوگرافی تمیز فارسی — بدون کادرهای شلوغ، بدون سیاه‌وسفید خشک و بدون عکس‌های کلیشه‌ای AI Slop).',
  'native-video':
    'ترکیب موشن‌گرافیک ادیتوریال رنگی با کلیپ‌های ویدیویی کوتاه و باکیفیت (۹:۱۶، بدون متن اضافه داخل تصویر).',
  'editorial-svg':
    'موشن‌گرافیک ادیتوریال رنگی همراه با تصویرسازی‌های برداری تمیز (SVG) هماهنگ با هویت بصری کتاب.',
};

export function buildContentProductionPrompt(opts: ContentPromptOptions): string {
  const chapterLines = opts.selectedChapters
    .map((ch) => `- \`workspace/${opts.bookSlug}/chapters/${ch}\``)
    .join('\n');

  const batchInstruction =
    opts.selectedChapters.length === 1
      ? 'از این فصل یک ریلز عمودی اینستاگرام (۹:۱۶ — 1080×1920) بساز. مدت‌زمان ویدیو را خودت به‌طور هوشمند متناسب با عمق محتوا و ریتم اینستاگرام تعیین کن (معمولاً بین ۴۵ تا ۹۰ ثانیه؛ نه عجولانه و نه کش‌دار).'
      : opts.batchMode === 'combined'
        ? `تمام ${opts.selectedChapters.length} فصل انتخاب‌شده را به‌صورت یکپارچه ترکیب کن و **دقیقاً یک ویدیوی واحد** (یک فایل JSON واحد) تولید کن که خط داستانی و ایده‌های اصلی همه این فصل‌ها را پیوسته روایت کند. مدت‌زمان را خودت هوشمندانه متناسب با اینستاگرام تعیین کن.`
        : `برای هر یک از ${opts.selectedChapters.length} فصل انتخاب‌شده یک ریلز مجزا با فایل JSON جداگانه در \`workspace/${opts.bookSlug}/content/\` تولید کن و مدت‌زمان هر کدام را هوشمندانه متناسب با اینستاگرام تنظیم کن.`;

  const captionLine = opts.includeCaptions
    ? 'زیرنویس متحرک وایرال اینستاگرامی (مینیمال بدون باکس تیره، با هایلایت رنگی روی کلمه فعال در منطقه امن پایین-میانه کادر): **فعال**.'
    : 'زیرنویس متحرک وایرال: غیرفعال.';

  const notesBlock = opts.extraNotes.trim()
    ? `\n### یادداشت و خواسته‌های اختصاصی کاربر\n${opts.extraNotes.trim()}\n`
    : '';

  if (opts.agentMode === 'notebooklm-voice-cloud') {
    return [
      `لطفاً ابتدا فایل‌های زیر را در مخزن \`${opts.forkRepo}\` بخوان و کاملاً طبق اصول محتوایی، واژه‌نامه و سیاست امنیتی آن‌ها عمل کن:`,
      `- \`AGENTS.md\` (بخش ۲ — حالت ۵: وویس آماده NotebookLM ← ساخت موشن‌گرافیک و رندر کامل در کلاد)`,
      `- \`.agents/skills/OFFICIAL_SKILLS.md\` (**سیاست امنیتی خط قرمز:** فقط از اسکیل‌ها و پکیج‌های رسمی و معتبر مثل \`remotion-dev/skills\` و اسکیل داخلی استفاده کن؛ مطلقاً هیچ اسکیل سوم‌شخص/متفرقه یا اسکریپت ناشناس \`curl | sh\` نصب نکن)`,
      `- \`.agents/skills/persian-book-reels/SKILL.md\``,
      `- \`docs/REEL_SCHEMA.md\``,
      '',
      `### پروژه، فصل‌ها و فایل صوتی پیوست‌شده (NotebookLM)`,
      `- کتاب / پروژه: **${opts.bookTitle}** (\`workspace/${opts.bookSlug}/\`)`,
      `- فایل‌های مرجع اجباری برای املای دقیق نام‌ها، نقل‌قول‌ها و اصطلاحات: \`workspace/${opts.bookSlug}/00-meta.md\` و (در صورت وجود) \`workspace/${opts.bookSlug}/glossary.md\``,
      `- فصل‌های مرتبط با این وویس:`,
      chapterLines,
      `- **منبع اصلی صدا و سناریو:** فایل صوتی پیوست‌شده در همین گفتگو که از خروجی **Google NotebookLM** استخراج شده است.`,
      '',
      `### مشخصات ساخت موشن‌گرافیک و رندر کلاد از روی وویس NotebookLM`,
      `- به فایل صوتی پیوست‌شده با دقت کامل گوش بده؛ **سناریوی جدید نساز، گویندگی مصنوعی (TTS) تولید نکن و موسیقی پس‌زمینه اضافه نکن** (وویس NotebookLM خودش نریشن و موزیک میکس‌شده دارد؛ کیفیت اصلی آن را بدون فیلتر تخریب‌کننده حفظ کن).`,
      `- فایل صوتی را بر اساس تغییر موضوع و ریتم طبیعی گفتار به \`hook\`، تعدادی \`scenes\` و \`outro\` تقسیم کن تا تغییر هر صحنه موشن‌گرافیک دقیقاً روی ضرب صدا بنشیند.`,
      `- **موشن‌گرافیک با اسکیل‌های رسمی:** با تکیه بر اسکیل‌های رسمی تاییدشده (\`remotion-dev/skills\` و \`.agents/skills/persian-book-reels/SKILL.md\`) و موتور \`reels-engine/\` (یا کامپوزیشن Remotion تمیز و استاندارد)، یک ویدیوی عمودی ۹:۱۶ (\`1080×1920\`، \`30fps\`) با موشن‌گرافیک ادیتوریال و بصری‌محور بساز: ${VISUAL_INSTRUCTIONS_CLOUD[opts.visualMode]} (لحن تیترها: ${TONE_LABELS[opts.tone]}؛ پیشنهاد برند: پالت تیره با رنگ تاکیدی سبز زمردی \`#00C882\`).`,
      `- ${captionLine} — متن زیرنویس را دقیقاً منطبق بر گفتار واقعی وویس پیوست‌شده با رسم‌الخط تمیز فارسی، نیم‌فاصله و وفاداری کامل به \`glossary.md\` زمان‌بندی و سینک کن.`,
      `- **موشن‌گرافیک پایانی برند پاب‌لب (الزامی):** بلافاصله پس از پایان وویس و زیرنویس، موشن‌گرافیک پایانی برند **PubLab** (شامل لوگوی برداری متحرک کتاب باز + \`Pub\` + حروف سبز زمردی \`#00BD74\` واژه \`LAB\` با ارلن آزمایشگاهی داخل حرف \`A\`، تگ‌لاین «نسخه کامل کتاب را در پاب‌لب بخوانید»، وب‌سایت \`publab.startuplab.site\` و آیدی تلگرام و اینستاگرام \`@publab_publication\`) باید در انتهای ویدیو نمایش داده شود. اگر با \`reels-engine/\` رندر می‌گیری، کامپوننت \`reels-engine/src/components/PubLabBrandOutro.tsx\` این کار را به‌صورت خودکار انجام می‌دهد؛ در غیر این صورت دقیقاً همان کامپوننت را در انتهای ویدیو قرار بده.`,
      `- یک کپشن جذاب اینستاگرامی همراه با آدرس سایت (\`https://publab.startuplab.site\`)، آیدی تلگرام و اینستاگرام (\`@publab_publication\`) و هشتگ‌های مرتبط فارسی آماده کن.`,
      notesBlock,
      `### پروتکل رندر کلاد، گیت و تحویل نهایی`,
      `- کل مراحل ساخت و رندر ویدیوی نهایی کم‌حجم و شفاف (H.264 / yuv420p / CRF 24 مناسب اینستاگرام) را **خودت در فضای ابری و خط فرمان** انجام بده؛ هیچ کار لوکالی روی سیستم من نگذار.`,
      `- فقط فایل سناریو/JSON سبک (مثلاً \`workspace/${opts.bookSlug}/content/<file>.json\` — **هرگز** فایل سنگین \`.mp4\` یا فایل صوتی باینری را در گیت کامیت نکن) را روی یک برنچ در فورک \`${opts.forkRepo}\` ثبت، در \`main\` فورک مرج کن و به \`${opts.upstreamRepo}:main\` Pull Request بزن.`,
      `- در پایان این ۳ مورد را مستقیم تحویل بده:`,
      `  1. **فایل ویدیوی نهایی \`.mp4\` آماده دانلود** (با صدای اصلی NotebookLM، زیرنویس وایرال سینک‌شده و موشن‌گرافیک پایانی برند پاب‌لب).`,
      `  2. **لینک PR** در گیت‌هاب.`,
      `  3. **کپشن نهایی اینستاگرام** همراه با لینک سایت، آیدی و هشتگ‌ها.`,
    ]
      .filter((line) => line !== undefined)
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  if (opts.agentMode === 'notebooklm-voice-local') {
    return [
      `لطفاً ابتدا فایل‌های زیر را در مخزن \`${opts.forkRepo}\` بخوان و طبق آن‌ها عمل کن:`,
      `- \`AGENTS.md\` (بخش ۲ — حالت ۴: وویس آماده NotebookLM ← ساخت JSON موشن‌گرافیک ← رندر لوکال)`,
      `- \`.agents/skills/persian-book-reels/SKILL.md\``,
      `- \`docs/REEL_SCHEMA.md\``,
      '',
      `### پروژه، فصل‌ها و فایل صوتی پیوست‌شده (NotebookLM)`,
      `- کتاب / پروژه: **${opts.bookTitle}** (\`workspace/${opts.bookSlug}/\`)`,
      `- فایل‌های مرجع اجباری برای املای دقیق نام‌ها، نقل‌قول‌ها و اصطلاحات: \`workspace/${opts.bookSlug}/00-meta.md\` و (در صورت وجود) \`workspace/${opts.bookSlug}/glossary.md\``,
      `- فصل‌های مرتبط با این وویس:`,
      chapterLines,
      `- **منبع اصلی صدا و سناریو:** فایل صوتی پیوست‌شده در همین چت که از خروجی **Google NotebookLM** استخراج شده است.`,
      '',
      `### مشخصات تبدیل وویس NotebookLM به JSON موشن‌گرافیک`,
      `- به فایل صوتی پیوست‌شده با دقت کامل گوش بده؛ **سناریوی جدید نساز و متن گوینده را عوض نکن**.`,
      `- فایل صوتی را بر اساس تغییر موضوع و ریتم طبیعی گفتار به \`hook\`، تعدادی \`scenes\` (به‌تناسب ساختار وویس، معمولاً ۳ تا ۷ سکانس) و \`outro\` تقسیم کن.`,
      `- برای هر سکانس، فیلد \`durationSec\` را دقیقاً مطابق زمان‌بندی واقعی بخش متناظر در فایل صوتی تنظیم کن تا مجموع \`durationSec\` با طول کل وویس برابر باشد و تغییر موشن‌گرافیک‌ها کاملاً روی ضرب صدا بنشیند.`,
      `- **بدون موسیقی اضافه:** وویس خروجی NotebookLM خودش موسیقی پس‌زمینه دارد؛ بنابراین فیلد \`music\` را در JSON قرار نده.`,
      `- **موشن‌گرافیک پایانی برند پاب‌لب خودکار است:** موتور \`reels-engine\` به‌صورت خودکار یک کارت پایانی متحرک شامل لوگوی **PubLab**، سایت \`publab.startuplab.site\` و آیدی \`@publab_publication\` را در انتهای تمام ویدیوها اضافه می‌کند؛ بنابراین \`outro\` در JSON را دقیقاً روی جمله پایانی وویس تنظیم کن.`,
      `- متن \`narration\` هر سکانس (و \`narration\` کل در سطح ریشه) را دقیقاً مطابق گفتار واقعی همان بخش در وویس پیوست‌شده با رسم‌الخط تمیز فارسی، نیم‌فاصله و وفاداری به \`glossary.md\` بنویس (تا زیرنویس وایرال کاملاً منطبق باشد).`,
      `- سبک بصری و لحن تیترها (${TONE_LABELS[opts.tone]}): ${VISUAL_INSTRUCTIONS_LOCAL[opts.visualMode]} (پیشنهاد برند: پالت تیره با رنگ تاکیدی سبز زمردی \`#00C882\` هماهنگ با هویت بصری پاب‌لب).`,
      `- ${captionLine}`,
      `- یک کپشن جذاب اینستاگرامی همراه با آدرس سایت (\`https://publab.startuplab.site\`)، آیدی تلگرام و اینستاگرام (\`@publab_publication\`) و هشتگ‌های مرتبط فارسی در فیلد \`caption\` بنویس.`,
      notesBlock,
      `### پروتکل تحویل و گیت`,
      `- هیچ عکس AI یا وویس جدیدی در چت تولید نکن (صدای نهایی همین وویس پیوست‌شده NotebookLM است).`,
      `- فایل JSON موشن‌گرافیک را در \`workspace/${opts.bookSlug}/content/<file>.json\` روی یک برنچ در فورک \`${opts.forkRepo}\` ثبت، به \`main\` فورک مرج کن و به \`${opts.upstreamRepo}:main\` Pull Request بزن.`,
      `- در پایان این ۳ مورد را تمیز و آماده تحویل بده:`,
      `  1. **لینک PR** و نام دقیق فایل صوتی که باید در \`workspace/${opts.bookSlug}/content/media/<file>.mp3\` بگذارم.`,
      `  2. **کپشن نهایی اینستاگرام** همراه با لینک سایت، آیدی و هشتگ‌ها.`,
      `  3. **دستورات رندر لوکال** (استخراج زیرنویس قابل ویرایش \`.srt\` + رندر نهایی MP4 با صدای NotebookLM و موشن‌گرافیک پایانی برند):`,
      `     \`git pull\``,
      `     \`cd reels-engine && npm run transcribe -- ../workspace/${opts.bookSlug}/content/<file>.json\``,
      `     \`npm run render -- ../workspace/${opts.bookSlug}/content/<file>.json --no-enhance\``,
    ]
      .filter((line) => line !== undefined)
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  if (opts.agentMode === 'self-voice-local') {
    return [
      `لطفاً ابتدا فایل‌های زیر را در مخزن \`${opts.forkRepo}\` بخوان و طبق آن‌ها عمل کن:`,
      `- \`AGENTS.md\` (بخش ۲ — حالت ۱: ضبط با صدای کاربر + زیرنویس قابل ویرایش + موشن‌گرافیک لوکال)`,
      `- \`.agents/skills/persian-book-reels/SKILL.md\``,
      `- \`docs/REEL_SCHEMA.md\``,
      '',
      `### پروژه و فصل‌های انتخاب‌شده`,
      `- کتاب / پروژه: **${opts.bookTitle}** (\`workspace/${opts.bookSlug}/\`)`,
      `- فایل‌های مرجع اجباری: \`workspace/${opts.bookSlug}/00-meta.md\` و (در صورت وجود) \`workspace/${opts.bookSlug}/glossary.md\``,
      `- فصل‌های هدف:`,
      chapterLines,
      '',
      `### مشخصات محتوا (حالت ضبط با صدای خودم)`,
      `- ${batchInstruction}`,
      `- لحن و متن خوانش (بسیار مهم): ${TONE_LABELS[opts.tone]} — متن \`narration\` را به **فارسی گفتاری، زنده و طبیعی (محاوره‌ایِ شیک)** بنویس تا هنگام خواندن با صدای من کاملاً صمیمی و جذاب باشد (از نثر خشک کتابی مثل «می‌نماید / نشسته‌ای» پرهیز کن).`,
      `- سبک بصری: ${VISUAL_INSTRUCTIONS_LOCAL[opts.visualMode]}`,
      `- ${captionLine}`,
      notesBlock,
      `### پروتکل تحویل و گیت`,
      `- هیچ عکس AI یا وویس مصنوعی در چت تولید نکن.`,
      `- فایل JSON موشن‌گرافیک را در \`workspace/${opts.bookSlug}/content/<file>.json\` روی یک برنچ در فورک \`${opts.forkRepo}\` ثبت، به \`main\` فورک مرج کن و به \`${opts.upstreamRepo}:main\` Pull Request بزن.`,
      `- در پایان این ۳ مورد را تمیز و آماده تحویل بده:`,
      `  1. **متن کامل و بخش‌بندی‌شده برای ضبط با صدای من** (با مکث‌ها و تأکیدهای پیشنهادی).`,
      `  2. **لینک PR** و نام دقیق فایل صوتی که باید در \`workspace/${opts.bookSlug}/content/media/<file>.mp3\` بگذارم.`,
      `  3. **دو دستور ساده لوکال** (استخراج زیرنویس قابل ویرایش \`.srt\` + رندر نهایی با بهبود استودیویی کیفیت صدا):`,
      `     \`git pull\``,
      `     \`cd reels-engine && npm run transcribe -- ../workspace/${opts.bookSlug}/content/<file>.json\``,
      `     \`npm run render -- ../workspace/${opts.bookSlug}/content/<file>.json\``,
    ]
      .filter((line) => line !== undefined)
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  if (opts.agentMode === 'local-json') {
    return [
      `لطفاً ابتدا فایل‌های زیر را در مخزن \`${opts.forkRepo}\` بخوان و طبق آن‌ها عمل کن:`,
      `- \`AGENTS.md\` (بخش ۲ — حالت ۲: تولید JSON ← رندر لوکال)`,
      `- \`.agents/skills/OFFICIAL_SKILLS.md\``,
      `- \`.agents/skills/persian-book-reels/SKILL.md\``,
      `- \`docs/REEL_SCHEMA.md\``,
      '',
      `### پروژه و فصل‌های انتخاب‌شده`,
      `- کتاب / پروژه: **${opts.bookTitle}** (\`workspace/${opts.bookSlug}/\`)`,
      `- فایل‌های مرجع اجباری: \`workspace/${opts.bookSlug}/00-meta.md\` و (در صورت وجود) \`workspace/${opts.bookSlug}/glossary.md\``,
      `- فصل‌های هدف:`,
      chapterLines,
      '',
      `### مشخصات محتوا (تولید JSON برای رندر لوکال)`,
      `- ${batchInstruction}`,
      `- لحن ریلز: ${TONE_LABELS[opts.tone]} (فارسی گفتاری، روان و طبیعی).`,
      `- سبک بصری: ${VISUAL_INSTRUCTIONS_LOCAL[opts.visualMode]}`,
      `- ${captionLine}`,
      notesBlock,
      `### پروتکل اجرا و گیت`,
      `- هیچ عکس AI در چت نساز و ادعای ارسال فایل صوتی در چت نکن.`,
      `- فقط فایل JSON را در \`workspace/${opts.bookSlug}/content/<file>.json\` روی فورک \`${opts.forkRepo}\` ثبت، به \`main\` فورک مرج و به \`${opts.upstreamRepo}:main\` Pull Request بزن.`,
      `- در پایان لینک PR و دستور رندر لوکال را بده:`,
      `  \`git pull\``,
      `  \`cd reels-engine && npm run render -- ../workspace/${opts.bookSlug}/content/<file>.json\``,
    ]
      .filter((line) => line !== undefined)
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  // Mode 3: Cloud Autonomous (Gemini Task / GPT & Codex)
  return [
    `لطفاً ابتدا فایل‌های زیر را در مخزن \`${opts.forkRepo}\` بخوان و طبق اصول محتوایی، واژه‌نامه و سیاست امنیتی آن‌ها عمل کن:`,
    `- \`AGENTS.md\` (بخش ۲ — حالت ۳: تولید و رندر کامل در کلاد)`,
    `- \`.agents/skills/OFFICIAL_SKILLS.md\` (فقط اسکیل‌ها و ابزارهای رسمی و معتبر — مطلقاً هیچ اسکیل سوم‌شخص/متفرقه‌ای نصب نکن)`,
    `- \`.agents/skills/persian-book-reels/SKILL.md\``,
    '',
    `### پروژه و فصل‌های انتخاب‌شده`,
    `- کتاب / پروژه: **${opts.bookTitle}** (\`workspace/${opts.bookSlug}/\`)`,
    `- فایل‌های مرجع اجباری: \`workspace/${opts.bookSlug}/00-meta.md\` و (در صورت وجود) \`workspace/${opts.bookSlug}/glossary.md\``,
    `- فصل‌های هدف:`,
    chapterLines,
    '',
    `### مشخصات خروجی نهایی (تولید و رندر کامل در کلاد — تحویل مستقیم MP4)`,
    `- ${batchInstruction}`,
    `- لحن ریلز: ${TONE_LABELS[opts.tone]} — متن گویندگی را کاملاً به **فارسی گفتاری، زنده و محاوره‌ایِ شیک** بنویس (نه لحن خشک کتابی).`,
    `- سبک بصری: ${VISUAL_INSTRUCTIONS_CLOUD[opts.visualMode]} — دستت برای طراحی موشن‌گرافیک خلاقانه و استعاره‌های بصری روان کاملاً باز است.`,
    `- صدا و زیرنویس: از **بهترین قابلیت‌ها و موتورهای داخلی خودت** برای گویندگی طبیعی و پرحس فارسی، موسیقی پس‌زمینه ملایم، زیرنویس وایرال دقیق و رندر کم‌حجم باکیفیت (مناسب اینستاگرام) استفاده کن.`,
    `- ${captionLine}`,
    `- رعایت کامل مناطق امن اینستاگرام (Safe Zones)، راست‌به‌چپ فارسی (RTL)، نیم‌فاصله و وفاداری کامل به اصطلاحات \`glossary.md\`.`,
    notesBlock,
    `### پروتکل تحویل و گیت`,
    `- کل تولید و رندر ویدیو را **خودت در فضای ابری و خط فرمان** انجام بده؛ هیچ کار لوکالی روی سیستم من نگذار.`,
    `- فقط فایل سناریو/کد سبک (مثلاً \`workspace/${opts.bookSlug}/content/<file>.json\` — **هرگز** فایل سنگین \`.mp4\` را کامیت نکن) را روی فورک \`${opts.forkRepo}\` مرج کن و به \`${opts.upstreamRepo}:main\` Pull Request بزن.`,
    `- در پایان، **فایل ویدیوی نهایی \`.mp4\` را مستقیم برای دانلود در اختیار من بگذار** همراه با لینک PR و کپشن اینستاگرام.`,
  ]
    .filter((line) => line !== undefined)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
