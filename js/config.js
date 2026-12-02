/*
 * 拾光花园演示配置
 * 所有人物、回忆与信件均为虚构示例。部署自己的版本时，
 * 可以直接替换下方文字，并通过页面上的“种一段记忆”添加照片。
 */

window.GARDEN_CONFIG = {
  mother: "妈妈",
  sender: "爱你的家人",
  occasion: "家庭记忆花园 · 演示版",

  intro: {
    kicker: "FOR FAMILY · A GARDEN OF DAYS",
    titleLead: "拾光",
    titleAccent: "花园",
    subtitle: "有些爱没有说出口，<br>就让它们在这里，慢慢开花。",
    button: "推开院门",
    hint: "建议打开音乐，慢慢逛"
  },

  hero: {
    eyebrow: "OUR FAMILY GARDEN",
    titleLead: "妈妈，",
    titleAccent: "今天花园<br>只为你盛开。",
    description: "这里是一份可继续生长的家庭记忆模板。每一朵花都可以保存一个故事、一张照片或一句想对家人说的话。",
    primaryButton: "看看花园",
    secondaryButton: "种下一段回忆",
    gardenHint: "点击任意一朵花，打开一段回忆"
  },

  letter: {
    seal: "家",
    envelopeTop: "TO 最爱的家人",
    envelopeName: "亲启",
    openHint: "轻轻拆开",
    salutation: "亲爱的妈妈：",
    paragraphs: [
      "这是一封示例信。",
      "有些感谢，在日常里总觉得不必特意说出口；可当它们被写下来，才发现每一件小事都值得被认真记住。",
      "谢谢那些一起吃饭、一起出门、一起把普通日子过好的时刻。愿以后还有更多时间，一起拍照、聊天、慢慢收集新的回忆。",
      "愿平安、健康、开心，愿每一个普通的日子都有温柔的回声。"
    ],
    closing: "生日快乐，妈妈。",
    signature: "爱你的家人",
    date: "写在一个值得纪念的日子"
  },

  wish: {
    eyebrow: "MAKE A WISH",
    title: "今天，把愿望留给最重要的人",
    description: "点亮一小片夜色和一盏烛光，把所有的好运气都送给家人。愿你少一点操劳，多一点属于自己的快乐。",
    lightButton: "点亮生日蜡烛",
    blowButton: "轻轻吹灭",
    micButton: "用麦克风吹灭",
    relightButton: "再点一次",
    micHint: "把嘴靠近麦克风，轻轻吹一下",
    wishes: [
      "愿家人永远开心。",
      "愿所念皆如愿，所行皆坦途。",
      "愿我们的陪伴，比岁月更长。"
    ],
    afterTitle: "愿望已经交给星星了。",
    afterText: "从今往后的每一个日子，我们一起慢慢实现。"
  },

  future: {
    eyebrow: "LETTERS TO TOMORROW",
    title: "把今天，寄给未来",
    description: "有些话不必急着说完。写一封给未来的信，交给时间保管，等约定的那天再一起打开。",
    emptyTitle: "这里还空着一个信封",
    emptyText: "写给一年后的家人，或者未来任意一个重要日子。",
    button: "写一封给未来的信",
    lockedLabel: "等待开启",
    openLabel: "打开这封信",
    unlockedNote: "时间到了，这封信正在等你。"
  },

  footer: {
    line: "愿我们还有好多好多日子，可以一起拍照、一起慢慢收集。",
    signature: "拾光花园 · 家庭记忆模板"
  },

  sampleMemories: [
    {
      id: "demo-birthday",
      title: "一张笑着的合照",
      date: "某个生日",
      author: "家人",
      category: "旧时光",
      color: "#d58f83",
      motif: "portrait",
      image: "",
      story: "示例回忆：那天大家原本都不想拍照，最后还是站在一起留下了一张合照。现在回看，才发现普通的一刻也很珍贵。"
    },
    {
      id: "demo-train",
      title: "赶车的小插曲",
      date: "一次旅行",
      author: "家人",
      category: "牵挂",
      color: "#d6b45e",
      motif: "door",
      image: "",
      story: "示例回忆：出门总是有一点手忙脚乱，但也正是这些小插曲，让后来的每一次提起都变得好笑又温暖。"
    },
    {
      id: "demo-summer",
      title: "夏天的街道",
      date: "某个暑假",
      author: "家人",
      category: "日常",
      color: "#d6a37a",
      motif: "flowers",
      image: "",
      story: "示例回忆：在街角遇到一束好看的光，于是停下来拍了一张照片。很多值得记住的日子，都是从这样的小事开始的。"
    },
    {
      id: "demo-trip",
      title: "一起看过的风景",
      date: "一次远行",
      author: "一家人",
      category: "远行",
      color: "#8fa080",
      motif: "sea",
      image: "",
      story: "示例回忆：有人走得快，有人走得慢，最后还是在同一个地方会合。旅行的意义，也许就是一起经历这些不同步的时刻。"
    },
    {
      id: "demo-dinner",
      title: "饭桌上的笑声",
      date: "普通的一天",
      author: "家人",
      category: "日常",
      color: "#b89bb0",
      motif: "flowers",
      image: "",
      story: "示例回忆：没有特别的节日，只是一起吃了一顿饭。后来才发现，真正让人想念的常常就是这些没有安排的晚上。"
    },
    {
      id: "demo-letter",
      title: "没有说完的话",
      date: "想家的时候",
      author: "家人",
      category: "牵挂",
      color: "#8ca9b8",
      motif: "door",
      image: "",
      story: "示例回忆：有些话当面说不出口，就先记在这里。等哪一天再打开，也许会变成一封很好的信。"
    }
  ]
};
