import { ServiceItem } from '../types/clinic';

export const INITIAL_SERVICES: ServiceItem[] = [
  {
    id: 'psychological-disorders',
    icon: 'Brain',
    category: 'clinical',
    durationMinutes: 60,
    priceDzd: 3500,
    title: {
      ar: 'الاضطرابات النفسية',
      fr: 'Troubles psychologiques',
    },
    shortDescription: {
      ar: 'تقييم ومرافقة نفسية متخصصة لفهم الأعراض واستعادة التوازن اليومي في بيئة آمنة.',
      fr: 'Évaluation et accompagnement psychologique pour comprendre les symptômes et retrouver un équilibre quotidien.',
    },
    fullDescription: {
      ar: 'نوفر جلسات استماع وتقييم نفسي شاملة تساعد على تحديد طبيعة الصعوبات النفسية وبناء خطة مرافقة فردية تراعي خصوصية كل حالة ووتيرتها.',
      fr: 'Nous proposons des séances d’écoute et d’évaluation approfondies afin de mieux cerner les difficultés rencontrées et d’élaborer un suivi personnalisé adapté au rythme de chacun.',
    },
    audience: {
      ar: 'الراشدون والشباب الباحثون عن فهم أوضح لحالتهم النفسية.',
      fr: 'Adultes et jeunes adultes souhaitant mieux comprendre leur état psychologique.',
    },
    approach: {
      ar: 'جلسات فردية سرية تقوم على التقييم المهني والمرافقة التدريجية.',
      fr: 'Séances individuelles confidentielles fondées sur l’évaluation et le suivi progressif.',
    },
  },
  {
    id: 'nervous-mental-difficulties',
    icon: 'Activity',
    category: 'clinical',
    durationMinutes: 50,
    priceDzd: 3000,
    title: {
      ar: 'الصعوبات العصبية والنفسية',
      fr: 'Difficultés nerveuses et mentales',
    },
    shortDescription: {
      ar: 'مرافقة عملية للتعامل مع الإرهاق العصبي، التوتر المستمر وضغوط الحياة اليومية.',
      fr: 'Accompagnement adapté face à la fatigue nerveuse, à la tension chronique et à la pression quotidienne.',
    },
    fullDescription: {
      ar: 'تساعد الجلسات على فهم مصادر الضغط العصبي والذهني، وتنظيم الاستجابات الانفعالية، وتعزيز مهارات الاستقرار والهدوء النفسي.',
      fr: 'Les séances permettent d’identifier les sources de surcharge nerveuse et mentale, de réguler les réactions émotionnelles et de renforcer la sérénité au quotidien.',
    },
    audience: {
      ar: 'الأفراد الذين يواجهون إجهاداً ذهنياً أو تقلبات في الطاقة والتركيز.',
      fr: 'Personnes confrontées à l’épuisement mental ou à une forte tension intérieure.',
    },
    approach: {
      ar: 'مقابلات داعمة مع استراتيجيات عملية لإدارة التوتر.',
      fr: 'Entretiens de soutien associés à des repères pratiques de gestion du stress.',
    },
  },
  {
    id: 'anxiety-fears',
    icon: 'ShieldAlert',
    category: 'emotional',
    durationMinutes: 50,
    priceDzd: 3000,
    title: {
      ar: 'القلق والمخاوف النفسية',
      fr: 'Anxiété et peurs psychologiques',
    },
    shortDescription: {
      ar: 'مساحة هادئة لفهم نوبات القلق والمخاوف المفرطة والعمل على تهدئتها تدريجياً.',
      fr: 'Un espace apaisant pour comprendre l’anxiété et les peurs envahissantes et avancer pas à pas.',
    },
    fullDescription: {
      ar: 'نرافقك في التعرف على آليات القلق والمخاوف التي تعيق راحتك اليومية، مع التركيز على بناء أدوات تأقلم عملية تعزز الشعور بالأمان والقدرة على المواجهة.',
      fr: 'Nous vous accompagnons pour identifier les mécanismes de l’anxiété et des peurs qui limitent votre quotidien, en développant des ressources concrètes pour retrouver davantage de calme.',
    },
    audience: {
      ar: 'من يعاني من قلق مستمر، توتر جسدي، أو مخاوف تعيق نشاطه اليومي.',
      fr: 'Personnes ressentant une inquiétude persistante ou des peurs affectant le quotidien.',
    },
    approach: {
      ar: 'عمل تدريجي منظم يركز على الوعي بالذات وتنظيم التنفس والأفكار.',
      fr: 'Travail progressif centré sur l’écoute, la régulation émotionnelle et les pensées.',
    },
  },
  {
    id: 'social-phobia',
    icon: 'UsersRound',
    category: 'emotional',
    durationMinutes: 50,
    priceDzd: 3000,
    title: {
      ar: 'الرهاب الاجتماعي',
      fr: 'Phobie sociale',
    },
    shortDescription: {
      ar: 'مرافقة متدرجة لتجاوز الحرج الشديد وتخفيف القلق في المواقف الاجتماعية والمهنية.',
      fr: 'Accompagnement progressif pour apprivoiser l’inconfort et l’anxiété dans les situations sociales.',
    },
    fullDescription: {
      ar: 'يساعد العمل النفسي على فهم الخوف من التقييم الاجتماعي وبناء الثقة بالتفاعل مع الآخرين بخطوات واقعية ومحترمة لحدود الشخص.',
      fr: 'Le suivi aide à comprendre la crainte du jugement et à retrouver plus d’aisance dans les échanges sociaux à travers des étapes réalistes et respectueuses.',
    },
    audience: {
      ar: 'الشباب والراشدون الذين يتجنبون التجمعات أو الحديث أمام الآخرين.',
      fr: 'Jeunes et adultes éprouvant des difficultés à s’exprimer ou à être en groupe.',
    },
    approach: {
      ar: 'دعم فردي متدرج لتعزيز المهارات الاجتماعية والارتياح الشخصي.',
      fr: 'Soutien individuel graduel pour renforcer la confiance relationnelle.',
    },
  },
  {
    id: 'depression',
    icon: 'CloudSun',
    category: 'emotional',
    durationMinutes: 60,
    priceDzd: 3500,
    title: {
      ar: 'الاكتئاب',
      fr: 'Dépression',
    },
    shortDescription: {
      ar: 'استماع متفهم ومرافقة إنسانية في فترات الحزن العميق وفقدان الدافعية.',
      fr: 'Une écoute bienveillante et un accompagnement humain face à la tristesse persistante et à la perte d’élan.',
    },
    fullDescription: {
      ar: 'في مساحة خالية من الأحكام، نعمل معاً على تفكيك مشاعر الثقل والعزلة واستعادة المعنى والتوازن في الإيقاع اليومي خطوة بخطوة.',
      fr: 'Dans un cadre confidentiel et sans jugement, nous avançons à votre rythme pour explorer les ressentis de fatigue morale et retrouver des repères au quotidien.',
    },
    audience: {
      ar: 'الأفراد الذين يمرون بفترات حزن ممتدة، انخفاض الطاقة، أو فقدان الشغف.',
      fr: 'Personnes traversant une période de baisse de moral, de fatigue ou d’isolement.',
    },
    approach: {
      ar: 'متابعة منتظمة داعمة تحترم حساسية المرحلة وخصوصية المريض.',
      fr: 'Suivi régulier et respectueux adapté à la sensibilité de chaque parcours.',
    },
  },
  {
    id: 'ocd-difficulties',
    icon: 'Repeat',
    category: 'clinical',
    durationMinutes: 60,
    priceDzd: 3500,
    title: {
      ar: 'الصعوبات الوسواسية القهرية',
      fr: 'Difficultés obsessionnelles compulsives',
    },
    shortDescription: {
      ar: 'مرافقة مهنية لفهم الأفكار المتكررة والسلوكيات القهرية والتخفيف من حدتها.',
      fr: 'Accompagnement professionnel pour mieux comprendre les pensées intrusives et les comportements répétitifs.',
    },
    fullDescription: {
      ar: 'نركز على مساعدة المريض في ملاحظة دورة الوساوس والقلق المرتبط بها، والعمل على استجابات أكثر هدوءاً واتزاناً تمنحه مساحة أوسع في حياته اليومية.',
      fr: 'Le travail thérapeutique aide à repérer le cycle des pensées répétitives et à développer progressivement des réponses plus sereines face à l’inconfort.',
    },
    audience: {
      ar: 'من يعاني من أفكار متكررة مزعجة أو طقوس يومية تستنزف الوقت والطاقة.',
      fr: 'Personnes gênées par des pensées envahissantes ou des rituels contraignants.',
    },
    approach: {
      ar: 'متابعة نفسية منظمة ومصممة حسب طبيعة الأعراض.',
      fr: 'Suivi structuré et individualisé selon les besoins exprimés.',
    },
  },
  {
    id: 'psychological-trauma',
    icon: 'HeartHandshake',
    category: 'emotional',
    durationMinutes: 60,
    priceDzd: 4000,
    title: {
      ar: 'الصدمات النفسية',
      fr: 'Traumatismes psychologiques',
    },
    shortDescription: {
      ar: 'مرافقة لطيفة وحذرة لمعالجة التجارب المؤلمة واستعادة الشعور بالأمان الداخلي.',
      fr: 'Un accompagnement doux et sécurisant pour traverser les expériences douloureuses.',
    },
    fullDescription: {
      ar: 'نعطي الأولوية للإحساس بالأمان النفسي داخل الجلسة، مما يتيح للمريض التعبير عن تجاربه الصعبة ببطء واحترام دون أي ضغط.',
      fr: 'La priorité est accordée au sentiment de sécurité émotionnelle, permettant d’aborder les événements difficiles progressivement et avec respect.',
    },
    audience: {
      ar: 'الأفراد الذين تعرضوا لمواقف صادمة أو تجارب مؤلمة ما زالت تؤثر عليهم.',
      fr: 'Personnes marquées par un événement pénible ou une expérience éprouvante.',
    },
    approach: {
      ar: 'احتواء نفسي آمن ومتابعة متدرجة تركز على التثبيت والاستقرار.',
      fr: 'Cadre contenant axé sur la stabilisation et la reconstruction progressive.',
    },
  },
  {
    id: 'attention-concentration',
    icon: 'Focus',
    category: 'cognitive',
    durationMinutes: 50,
    priceDzd: 3000,
    title: {
      ar: 'صعوبات الانتباه والتركيز',
      fr: 'Difficultés d’attention et de concentration',
    },
    shortDescription: {
      ar: 'تقييم ومرافقة لتعزيز التركيز وتنظيم المهام لدى التلاميذ والطلبة والراشدين.',
      fr: 'Évaluation et accompagnement pour soutenir la concentration et l’organisation au quotidien.',
    },
    fullDescription: {
      ar: 'نعمل على فهم أسباب التشتت وضعف الانتباه واقتراح خطط عملية لتنظيم الوقت والدراسة والعمل بما ينسجم مع قدرات كل فرد.',
      fr: 'Nous explorons les facteurs liés à la dispersion mentale afin de mettre en place des habitudes d’organisation adaptées aux études comme au travail.',
    },
    audience: {
      ar: 'الأطفال، المراهقون، الطلبة، والراشدون ذوو الصعوبة في التركيز.',
      fr: 'Enfants, adolescents, étudiants et adultes rencontrant des troubles de l’attention.',
    },
    approach: {
      ar: 'ملاحظة متخصصة وتمارين تنظيمية وخطط متابعة عملية.',
      fr: 'Observation attentive, repères méthodologiques et suivi personnalisé.',
    },
  },
  {
    id: 'learning-difficulties',
    icon: 'BookOpen',
    category: 'cognitive',
    durationMinutes: 50,
    priceDzd: 3000,
    title: {
      ar: 'صعوبات التعلم',
      fr: 'Difficultés d’apprentissage',
    },
    shortDescription: {
      ar: 'فهم الصعوبات المعرفية والوجدانية المرتبطة بالتعلم ودعم الطفل والأسرة.',
      fr: 'Compréhension des difficultés liées à l’apprentissage et accompagnement de l’enfant et de sa famille.',
    },
    fullDescription: {
      ar: 'نساعد الأسر على فهم طبيعة صعوبات التعلم لدى أبنائهم وتخفيف الضغط النفسي المرتبط بها، مع بناء ثقة الطفل بقدراته الخاصة.',
      fr: 'Nous accompagnons les familles pour mieux cerner les difficultés d’apprentissage, apaiser la pression scolaire et soutenir l’estime de soi de l’enfant.',
    },
    audience: {
      ar: 'التلاميذ وأولياء أمورهم الباحثون عن توجيه نفسي وتربوي متزن.',
      fr: 'Élèves et parents souhaitant un accompagnement psychologique adapté.',
    },
    approach: {
      ar: 'تقييم أولي متكامل ومرافقة بالتنسيق مع الأسرة.',
      fr: 'Évaluation initiale attentive et guidance régulière auprès des parents.',
    },
  },
  {
    id: 'academic-difficulties',
    icon: 'GraduationCap',
    category: 'cognitive',
    durationMinutes: 50,
    priceDzd: 3000,
    title: {
      ar: 'الصعوبات الدراسية',
      fr: 'Difficultés scolaires et académiques',
    },
    shortDescription: {
      ar: 'مواكبة نفسية لمواجهة قلق الامتحانات، فقدان الدافعية، وتنظيم المسار الدراسي.',
      fr: 'Soutien psychologique face au stress des examens, à la démotivation et à l’organisation scolaire.',
    },
    fullDescription: {
      ar: 'نرافق التلاميذ والطلبة لتجاوز رهبة الامتحانات، التغلب على التراجع الدراسي، وإيجاد توازن صحي بين التحصيل العلمي والراحة النفسية.',
      fr: 'Nous aidons les élèves et étudiants à traverser le stress des évaluations, à mieux gérer la fatigue scolaire et à retrouver un équilibre sain.',
    },
    audience: {
      ar: 'تلاميذ المتوسط والثانوي وطلبة الجامعة.',
      fr: 'Collégiens, lycéens et étudiants universitaires.',
    },
    approach: {
      ar: 'جلسات توجيه ومرافقة لتعزيز الدافعية وإدارة الضغوط الدراسية.',
      fr: 'Séances de soutien axées sur la motivation et la gestion de la pression.',
    },
  },
  {
    id: 'family-therapy',
    icon: 'Home',
    category: 'relational',
    durationMinutes: 75,
    priceDzd: 4500,
    title: {
      ar: 'العلاج الأسري',
      fr: 'Thérapie familiale',
    },
    shortDescription: {
      ar: 'مساحة حوار هادئة لتعزيز التواصل وحل التوترات داخل الأسرة باحترام متبادل.',
      fr: 'Un cadre d’écoute neutre pour apaiser les tensions et renforcer la communication au sein de la famille.',
    },
    fullDescription: {
      ar: 'تتيح الجلسات الأسرية لكل فرد التعبير عن مشاعره وحاجاته بإنصاف، مما يساعد على فهم الديناميكيات العائلية وبناء تواصل أكثر دفئاً ووضوحاً.',
      fr: 'Les séances familiales offrent à chaque membre un espace d’expression équitable afin de mieux comprendre les dynamiques familiales et apaiser les échanges.',
    },
    audience: {
      ar: 'الأسر التي تواجه خلافات متكررة أو تغيرات حياتية مؤثرة.',
      fr: 'Familles confrontées à des conflits persistants ou à des transitions importantes.',
    },
    approach: {
      ar: 'جلسات جماعية عائلية بإدارة محايدة ومهنية.',
      fr: 'Entretiens familiaux guidés avec neutralité et bienveillance.',
    },
  },
  {
    id: 'group-therapy',
    icon: 'Users',
    category: 'relational',
    durationMinutes: 90,
    priceDzd: 2500,
    title: {
      ar: 'العلاج الجماعي',
      fr: 'Thérapie de groupe',
    },
    shortDescription: {
      ar: 'لقاءات دعم منظمة تتيح تبادل التجارب في إطار سري ومحترم بإشراف الأخصائية.',
      fr: 'Rencontres structurées permettant de partager son vécu dans un cadre confidentiel encadré.',
    },
    fullDescription: {
      ar: 'يساعد العمل ضمن مجموعة صغيرة متجانسة على تقليل الشعور بالعزلة والاستفادة من تجارب الآخرين ضمن قواعد واضحة للسرية والاحترام.',
      fr: 'Le travail en petit groupe favorise le sentiment de ne pas être seul et l’échange constructif, encadré par des règles strictes de confidentialité.',
    },
    audience: {
      ar: 'الراغبون في الاستفادة من ديناميكية الدعم الجماعي المتخصص.',
      fr: 'Personnes souhaitant bénéficier de la richesse d’un groupe encadré.',
    },
    approach: {
      ar: 'مجموعات صغيرة منضبطة بقواعد السرية والاستماع المتبادل.',
      fr: 'Petits groupes animés selon des règles claires d’écoute et de discrétion.',
    },
  },
  {
    id: 'couple-therapy',
    icon: 'Heart',
    category: 'relational',
    durationMinutes: 75,
    priceDzd: 4500,
    title: {
      ar: 'العلاج الزوجي',
      fr: 'Thérapie de couple',
    },
    shortDescription: {
      ar: 'مرافقة متوازنة للزوجين لإعادة بناء الحوار، فهم الاحتياجات، وإدارة الخلافات.',
      fr: 'Un accompagnement équilibré pour restaurer le dialogue, comprendre les besoins et traverser les crises.',
    },
    fullDescription: {
      ar: 'توفر الجلسات مساحة حيادية وآمنة للطرفين للتعبير عن رؤيتهما والعمل على تحسين التواصل العاطفي والقرارات المشتركة باحترام ووضوح.',
      fr: 'Les séances offrent un terrain neutre et sécurisant permettant à chacun des partenaires de s’exprimer et de travailler à un dialogue plus apaisé.',
    },
    audience: {
      ar: 'الأزواج والمقبلون على الزواج الباحثون عن تواصل صحي ومستقر.',
      fr: 'Couples traversant une période de tension ou souhaitant consolider leur lien.',
    },
    approach: {
      ar: 'جلسات ثنائية محايدة تركز على الاستماع الفعّال والحوار البنّاء.',
      fr: 'Entretiens conjoints neutres centrés sur l’écoute active et la clarté.',
    },
  },
];
