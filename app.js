/**
 * looser 初期プロトタイプ
 * - すべてのデータは「仮データ（サンプルデータ）」です。
 * - 将来 Supabase 等のバックエンドと接続しやすいよう、
 *   データアクセス層（MockRepository）と機能モジュール（FEATURE_REGISTRY）を分離しています。
 * - 秘密鍵・APIキーは一切含みません。
 */

const STORAGE_KEY = "looser_proto_state_v1";

/**
 * 仮データ（サンプルデータ）定義
 * 実運用時は Supabase 等の外部データソースに差し替え可能な構造
 */
function createInitialMockState() {
  return {
    currentUser: {
      id: "u_me",
      name: "ソラ（仮データ）",
      handle: "@sora_demo",
      bio: "looserの仮想空間を探索中のユーザーです。音楽・ゲーム・創作が好きです。"
    },
    settings: {
      menuPosition: "left", // "left" | "right" | "top" | "bottom" | "free"
      labelMode: "both",    // "icon" | "text" | "both"
      freePos: { x: 24, y: 80 },
      menuOrder: [
        "home",
        "media",
        "stories",
        "friends",
        "dm",
        "groups",
        "ai",
        "profile",
        "settings"
      ],
      enabledFeatures: {
        home: true,
        media: true,
        stories: true,
        friends: true,
        dm: true,
        groups: true,
        ai: true,
        profile: true,
        settings: true
      }
    },
    posts: [
      {
        id: "p_1",
        author: "ミナト（仮データ）",
        handle: "@minato_v",
        text: "looserの仮想広場にログインしました！メニューの位置を左から下に変えてみたけど操作しやすいです。",
        mediaType: null,
        mediaLabel: null,
        likes: 12,
        liked: false,
        createdAt: "5分前"
      },
      {
        id: "p_2",
        author: "アオイ（仮データ）",
        handle: "@aoi_art",
        text: "今週作った仮想空間のステージラフです（画像は仮データ表示）。",
        mediaType: "image",
        mediaLabel: "仮画像：夕暮れの浮島ステージ.png",
        likes: 28,
        liked: true,
        createdAt: "24分前"
      },
      {
        id: "p_3",
        author: "レン（仮データ）",
        handle: "@ren_sound",
        text: "ループBGMのテスト動画（動画は仮データ表示）をアップしました。",
        mediaType: "video",
        mediaLabel: "仮動画：chill_loop_01.mp4（0:18）",
        likes: 9,
        liked: false,
        createdAt: "1時間前"
      }
    ],
    stories: [
      { id: "s_1", user: "ミナト（仮）", avatar: "ミ", note: "仮想カフェで作業中" },
      { id: "s_2", user: "アオイ（仮）", avatar: "ア", note: "新作スケッチ公開予定" },
      { id: "s_3", user: "レン（仮）", avatar: "レ", note: "シンセ音作り配信テスト" }
    ],
    users: [
      { id: "u_2", name: "ミナト（仮データ）", handle: "@minato_v", following: true, isFriend: true },
      { id: "u_3", name: "アオイ（仮データ）", handle: "@aoi_art", following: true, isFriend: false },
      { id: "u_4", name: "レン（仮データ）", handle: "@ren_sound", following: false, isFriend: false }
    ],
    dmMessages: {
      u_2: [
        { id: "m_1", fromMe: false, text: "やあ！今日の仮想イベント行く？" },
        { id: "m_2", fromMe: true, text: "行くよ！19時に集合しよう。" }
      ],
      u_3: [
        { id: "m_3", fromMe: false, text: "ステージの感想ありがとう！" }
      ],
      u_4: []
    },
    groups: [
      {
        id: "g_1",
        name: "仮想ワールド制作部（仮データ）",
        members: 14,
        messages: [
          { id: "gm_1", sender: "ミナト（仮）", text: "次のワールドの入口ゲート案できたよ" },
          { id: "gm_2", sender: "アオイ（仮）", text: "看板の色合い、明るめがいいかも！" }
        ]
      },
      {
        id: "g_2",
        name: "週末ゲーム＆雑談部屋（仮データ）",
        members: 27,
        messages: [
          { id: "gm_3", sender: "レン（仮）", text: "今夜21時から対戦部屋立てます" }
        ]
      }
    ]
  };
}

/**
 * 状態管理（将来 Supabase 等へ差し替え可能な窓口）
 */
class Store {
  constructor() {
    this.state = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialMockState();
      const parsed = JSON.parse(raw);
      const base = createInitialMockState();
      return {
        ...base,
        ...parsed,
        settings: {
          ...base.settings,
          ...(parsed.settings || {}),
          freePos: {
            ...base.settings.freePos,
            ...((parsed.settings && parsed.settings.freePos) || {})
          },
          enabledFeatures: {
            ...base.settings.enabledFeatures,
            ...((parsed.settings && parsed.settings.enabledFeatures) || {})
          }
        }
      };
    } catch {
      return createInitialMockState();
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // ストレージ制限時はメモリ上のみで継続
    }
  }

  resetMockData() {
    this.state = createInitialMockState();
    this.save();
  }
}

const store = new Store();

/**
 * 機能レジストリ（後から新機能を追加しやすい構造）
 * 各機能に個別URL（#/route）と描画関数を紐づける
 */
const FEATURE_REGISTRY = {
  home: {
    id: "home",
    label: "ホーム",
    icon: "🏠",
    route: "/home",
    render: renderHomeView
  },
  media: {
    id: "media",
    label: "画像・動画投稿",
    icon: "🎬",
    route: "/media",
    render: renderMediaPostView
  },
  stories: {
    id: "stories",
    label: "ストーリー",
    icon: "✨",
    route: "/stories",
    render: renderStoriesView
  },
  friends: {
    id: "friends",
    label: "フォロー・フレンド",
    icon: "🤝",
    route: "/friends",
    render: renderFriendsView
  },
  dm: {
    id: "dm",
    label: "DM",
    icon: "✉️",
    route: "/dm",
    render: renderDmView
  },
  groups: {
    id: "groups",
    label: "グループチャット",
    icon: "💬",
    route: "/groups",
    render: renderGroupsView
  },
  ai: {
    id: "ai",
    label: "AI機能",
    icon: "🤖",
    route: "/ai",
    render: renderAiPlaceholderView
  },
  profile: {
    id: "profile",
    label: "プロフィール",
    icon: "🪪",
    route: "/profile",
    render: renderProfileView
  },
  settings: {
    id: "settings",
    label: "設定",
    icon: "⚙️",
    route: "/settings",
    render: renderSettingsView
  }
};

/* ---------------- ビュー描画関数 ---------------- */

function renderHomeView(container) {
  const { posts, currentUser } = store.state;

  const composer = document.createElement("section");
  composer.className = "card";
  composer.innerHTML = `
    <h2 class="card-title">いま何してる？（投稿・いいね）</h2>
    <form id="home-post-form">
      <label for="post-text" class="small muted">投稿内容（仮データとしてブラウザ内に保存されます）</label>
      <textarea id="post-text" placeholder="looserでの出来事やアイデアを書いてみよう..." required></textarea>
      <div class="row-between" style="margin-top: 10px;">
        <span class="small muted">投稿者: ${escapeHtml(currentUser.name)}</span>
        <button type="submit" class="btn btn-primary">投稿する</button>
      </div>
    </form>
  `;

  composer.querySelector("#home-post-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = composer.querySelector("#post-text");
    const text = input.value.trim();
    if (!text) return;

    store.state.posts.unshift({
      id: "p_" + Date.now(),
      author: currentUser.name,
      handle: currentUser.handle,
      text,
      mediaType: null,
      mediaLabel: null,
      likes: 0,
      liked: false,
      createdAt: "たった今"
    });
    store.save();
    renderApp();
  });

  container.appendChild(composer);

  posts.forEach((post) => {
    const card = document.createElement("article");
    card.className = "card";
    const mediaHtml = post.mediaType
      ? `<div class="media-box">
           <div class="media-badge">${post.mediaType === "video" ? "動画（仮データ）" : "画像（仮データ）"}</div>
           <div class="small">${escapeHtml(post.mediaLabel || "")}</div>
         </div>`
      : "";

    card.innerHTML = `
      <div class="post-header">
        <div>
          <span class="author-name">${escapeHtml(post.author)}</span>
          <span class="author-handle">${escapeHtml(post.handle)}</span>
        </div>
        <span class="small muted">${escapeHtml(post.createdAt)}</span>
      </div>
      <p class="post-body">${escapeHtml(post.text)}</p>
      ${mediaHtml}
      <div class="post-actions">
        <button type="button" class="btn btn-sm like-btn" aria-pressed="${post.liked}">
          ${post.liked ? "♥" : "♡"} いいね <span class="like-count">${post.likes}</span>
        </button>
      </div>
    `;

    card.querySelector(".like-btn").addEventListener("click", () => {
      post.liked = !post.liked;
      post.likes += post.liked ? 1 : -1;
      store.save();
      renderApp();
    });

    container.appendChild(card);
  });
}

function renderMediaPostView(container) {
  const { currentUser, posts } = store.state;
  const card = document.createElement("section");
  card.className = "card";
  card.innerHTML = `
    <h2 class="card-title">画像・動画投稿（仮データ対応）</h2>
    <p class="muted">プロトタイプのため、選択したメディアは仮のプレビュー情報として投稿されます。</p>
    <form id="media-post-form">
      <div class="row" style="margin-bottom: 10px;">
        <label for="media-type" class="small">種別:</label>
        <select id="media-type" style="max-width: 180px;">
          <option value="image">画像</option>
          <option value="video">動画</option>
        </select>
        <input id="media-file-label" type="text" placeholder="例: 仮想ステージ.png（空欄でも可）" style="flex: 1;" />
      </div>
      <textarea id="media-caption" placeholder="キャプションを入力..." required></textarea>
      <div style="margin-top: 10px;">
        <button type="submit" class="btn btn-primary">メディア付きで投稿</button>
      </div>
    </form>
  `;

  card.querySelector("#media-post-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const type = card.querySelector("#media-type").value;
    const customLabel = card.querySelector("#media-file-label").value.trim();
    const caption = card.querySelector("#media-caption").value.trim();
    if (!caption) return;

    const defaultLabel = type === "video" ? "仮動画：sample_clip.mp4" : "仮画像：sample_image.png";
    store.state.posts.unshift({
      id: "p_" + Date.now(),
      author: currentUser.name,
      handle: currentUser.handle,
      text: caption,
      mediaType: type,
      mediaLabel: customLabel || defaultLabel,
      likes: 0,
      liked: false,
      createdAt: "たった今"
    });
    store.save();
    navigateTo("/home");
  });

  container.appendChild(card);

  const mediaPosts = posts.filter((p) => p.mediaType);
  const listCard = document.createElement("section");
  listCard.className = "card";
  listCard.innerHTML = `<h3 class="card-title">メディア投稿一覧（${mediaPosts.length}件）</h3>`;
  mediaPosts.forEach((p) => {
    const item = document.createElement("div");
    item.className = "list-item";
    item.innerHTML = `
      <div>
        <div class="author-name">${escapeHtml(p.author)}</div>
        <div class="small muted">${escapeHtml(p.mediaLabel)} — ${escapeHtml(p.text)}</div>
      </div>
      <span class="small muted">${escapeHtml(p.createdAt)}</span>
    `;
    listCard.appendChild(item);
  });
  container.appendChild(listCard);
}

function renderStoriesView(container) {
  const { stories, currentUser } = store.state;
  const card = document.createElement("section");
  card.className = "card";

  const chipsHtml = stories
    .map(
      (s) => `
      <button type="button" class="story-chip" data-story-id="${s.id}">
        <span class="story-ring"><span class="story-avatar">${escapeHtml(s.avatar)}</span></span>
        <span class="small">${escapeHtml(s.user)}</span>
      </button>
    `
    )
    .join("");

  card.innerHTML = `
    <h2 class="card-title">ストーリー</h2>
    <div class="story-strip" role="list">${chipsHtml}</div>
    <div id="story-preview" class="media-box" style="margin-top: 14px;">
      <div class="small muted">上のストーリーを押すと内容が表示されます（仮データ）。</div>
    </div>
    <form id="story-add-form" class="row" style="margin-top: 14px;">
      <input id="story-note" type="text" placeholder="短いストーリーを一言投稿..." style="flex: 1;" required />
      <button type="submit" class="btn btn-primary">追加</button>
    </form>
  `;

  card.querySelectorAll(".story-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = stories.find((x) => x.id === btn.dataset.storyId);
      if (!target) return;
      card.querySelector("#story-preview").innerHTML = `
        <div class="media-badge">${escapeHtml(target.user)} のストーリー（仮データ）</div>
        <div>${escapeHtml(target.note)}</div>
      `;
    });
  });

  card.querySelector("#story-add-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = card.querySelector("#story-note");
    const note = input.value.trim();
    if (!note) return;
    stories.unshift({
      id: "s_" + Date.now(),
      user: currentUser.name,
      avatar: "自",
      note
    });
    store.save();
    renderApp();
  });

  container.appendChild(card);
}

function renderFriendsView(container) {
  const { users } = store.state;
  const card = document.createElement("section");
  card.className = "card";
  card.innerHTML = `<h2 class="card-title">フォロー・フレンド管理（仮データ）</h2>`;

  users.forEach((u) => {
    const row = document.createElement("div");
    row.className = "list-item";
    row.innerHTML = `
      <div>
        <div class="author-name">${escapeHtml(u.name)} <span class="author-handle">${escapeHtml(u.handle)}</span></div>
        <div class="small muted">${u.isFriend ? "フレンド成立中" : "フレンド未成立"}</div>
      </div>
      <div class="row">
        <button type="button" class="btn btn-sm follow-btn">${u.following ? "フォロー中" : "フォローする"}</button>
        <button type="button" class="btn btn-sm friend-btn">${u.isFriend ? "フレンド解除" : "フレンド申請"}</button>
      </div>
    `;

    row.querySelector(".follow-btn").addEventListener("click", () => {
      u.following = !u.following;
      store.save();
      renderApp();
    });

    row.querySelector(".friend-btn").addEventListener("click", () => {
      u.isFriend = !u.isFriend;
      store.save();
      renderApp();
    });

    card.appendChild(row);
  });

  container.appendChild(card);
}

function renderDmView(container) {
  const { users, dmMessages } = store.state;
  const activeUserId = container.dataset.selectedUser || (users[0] && users[0].id);
  const selectedUser = users.find((u) => u.id === activeUserId) || users[0];
  const msgs = dmMessages[selectedUser.id] || [];

  const card = document.createElement("section");
  card.className = "card";
  card.innerHTML = `
    <h2 class="card-title">ダイレクトメッセージ（DM・仮データ）</h2>
    <div class="row" style="margin-bottom: 12px;">
      <label for="dm-partner" class="small">相手:</label>
      <select id="dm-partner" style="max-width: 260px;">
        ${users.map((u) => `<option value="${u.id}" ${u.id === selectedUser.id ? "selected" : ""}>${escapeHtml(u.name)}</option>`).join("")}
      </select>
    </div>
    <div class="chat-log" id="dm-log">
      ${
        msgs.length
          ? msgs
              .map(
                (m) => `
            <div class="msg ${m.fromMe ? "is-mine" : ""}">
              <div class="small muted">${m.fromMe ? "自分" : escapeHtml(selectedUser.name)}</div>
              <div>${escapeHtml(m.text)}</div>
            </div>
          `
              )
              .join("")
          : `<div class="small muted">まだメッセージはありません。</div>`
      }
    </div>
    <form id="dm-form" class="row">
      <input id="dm-input" type="text" placeholder="メッセージを入力..." style="flex: 1;" required />
      <button type="submit" class="btn btn-primary">送信</button>
    </form>
  `;

  card.querySelector("#dm-partner").addEventListener("change", (e) => {
    container.dataset.selectedUser = e.target.value;
    renderApp();
  });

  card.querySelector("#dm-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = card.querySelector("#dm-input");
    const text = input.value.trim();
    if (!text) return;
    if (!store.state.dmMessages[selectedUser.id]) {
      store.state.dmMessages[selectedUser.id] = [];
    }
    store.state.dmMessages[selectedUser.id].push({
      id: "m_" + Date.now(),
      fromMe: true,
      text
    });
    container.dataset.selectedUser = selectedUser.id;
    store.save();
    renderApp();
  });

  container.appendChild(card);
}

function renderGroupsView(container) {
  const { groups, currentUser } = store.state;
  const activeGroupId = container.dataset.selectedGroup || (groups[0] && groups[0].id);
  const group = groups.find((g) => g.id === activeGroupId) || groups[0];

  const card = document.createElement("section");
  card.className = "card";
  card.innerHTML = `
    <h2 class="card-title">グループチャット（仮データ）</h2>
    <div class="row" style="margin-bottom: 12px;">
      <label for="group-select" class="small">ルーム:</label>
      <select id="group-select" style="max-width: 300px;">
        ${groups.map((g) => `<option value="${g.id}" ${g.id === group.id ? "selected" : ""}>${escapeHtml(g.name)}（${g.members}人）</option>`).join("")}
      </select>
    </div>
    <div class="chat-log">
      ${group.messages
        .map(
          (m) => `
          <div class="msg">
            <div class="small muted">${escapeHtml(m.sender)}</div>
            <div>${escapeHtml(m.text)}</div>
          </div>
        `
        )
        .join("")}
    </div>
    <form id="group-form" class="row">
      <input id="group-input" type="text" placeholder="グループに送信..." style="flex: 1;" required />
      <button type="submit" class="btn btn-primary">送信</button>
    </form>
  `;

  card.querySelector("#group-select").addEventListener("change", (e) => {
    container.dataset.selectedGroup = e.target.value;
    renderApp();
  });

  card.querySelector("#group-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = card.querySelector("#group-input");
    const text = input.value.trim();
    if (!text) return;
    group.messages.push({
      id: "gm_" + Date.now(),
      sender: currentUser.name,
      text
    });
    container.dataset.selectedGroup = group.id;
    store.save();
    renderApp();
  });

  container.appendChild(card);
}

function renderAiPlaceholderView(container) {
  const card = document.createElement("section");
  card.className = "card";
  card.innerHTML = `
    <h2 class="card-title">AI機能（将来追加予定）</h2>
    <p class="muted">
      このエリアは将来AIアシスタントや仮想空間ガイドなどの機能を追加するための拡張枠です。
      セキュリティに配慮し、APIキー等はフロントエンドではなく安全なバックエンド経由で接続する設計を想定しています。
    </p>
    <div class="media-box">
      <div class="media-badge">ステータス</div>
      <div>準備中（プレースホルダー表示・仮データ）</div>
    </div>
  `;
  container.appendChild(card);
}

function renderProfileView(container) {
  const { currentUser, posts } = store.state;
  const myPosts = posts.filter((p) => p.handle === currentUser.handle);

  const card = document.createElement("section");
  card.className = "card";
  card.innerHTML = `
    <h2 class="card-title">プロフィール</h2>
    <form id="profile-form">
      <div style="margin-bottom: 10px;">
        <label for="prof-name" class="small muted">表示名</label>
        <input id="prof-name" type="text" value="${escapeHtml(currentUser.name)}" required />
      </div>
      <div style="margin-bottom: 10px;">
        <label for="prof-bio" class="small muted">自己紹介</label>
        <textarea id="prof-bio">${escapeHtml(currentUser.bio)}</textarea>
      </div>
      <div class="row-between">
        <span class="small muted">ID: ${escapeHtml(currentUser.handle)} / 投稿数: ${myPosts.length}</span>
        <button type="submit" class="btn btn-primary">プロフィールを保存</button>
      </div>
    </form>
  `;

  card.querySelector("#profile-form").addEventListener("submit", (e) => {
    e.preventDefault();
    currentUser.name = card.querySelector("#prof-name").value.trim() || currentUser.name;
    currentUser.bio = card.querySelector("#prof-bio").value.trim();
    store.save();
    renderApp();
  });

  container.appendChild(card);
}

function renderSettingsView(container) {
  const { settings } = store.state;
  const allIds = Object.keys(FEATURE_REGISTRY);

  // 順番リストに不足があれば補完
  allIds.forEach((id) => {
    if (!settings.menuOrder.includes(id)) settings.menuOrder.push(id);
  });

  const card = document.createElement("section");
  card.className = "card";
  card.innerHTML = `
    <h2 class="card-title">メニュー配置・表示設定（ユーザーごとに保存）</h2>

    <div class="setting-row">
      <div>
        <div class="author-name">メニュー配置位置</div>
        <div class="small muted">左・右・上・下・自由配置から選択（自由配置時は画面上のドラッグボタンで移動）</div>
      </div>
      <select id="menu-pos-select" style="max-width: 180px;">
        <option value="left" ${settings.menuPosition === "left" ? "selected" : ""}>左</option>
        <option value="right" ${settings.menuPosition === "right" ? "selected" : ""}>右</option>
        <option value="top" ${settings.menuPosition === "top" ? "selected" : ""}>上</option>
        <option value="bottom" ${settings.menuPosition === "bottom" ? "selected" : ""}>下</option>
        <option value="free" ${settings.menuPosition === "free" ? "selected" : ""}>自由配置</option>
      </select>
    </div>

    <div class="setting-row">
      <div>
        <div class="author-name">表示スタイル</div>
        <div class="small muted">アイコンのみ / 文字のみ / アイコン＋文字</div>
      </div>
      <select id="label-mode-select" style="max-width: 180px;">
        <option value="both" ${settings.labelMode === "both" ? "selected" : ""}>アイコン＋文字</option>
        <option value="icon" ${settings.labelMode === "icon" ? "selected" : ""}>アイコンのみ</option>
        <option value="text" ${settings.labelMode === "text" ? "selected" : ""}>文字のみ</option>
      </select>
    </div>

    <h3 class="card-title" style="margin-top: 18px;">機能の表示ON/OFFと並び順</h3>
    <div id="feature-order-list"></div>

    <div class="row-between" style="margin-top: 18px;">
      <button type="button" id="reset-demo-btn" class="btn">仮データを初期状態に戻す</button>
      <span class="small muted">変更は自動保存されます</span>
    </div>
  `;

  card.querySelector("#menu-pos-select").addEventListener("change", (e) => {
    settings.menuPosition = e.target.value;
    store.save();
    renderApp();
  });

  card.querySelector("#label-mode-select").addEventListener("change", (e) => {
    settings.labelMode = e.target.value;
    store.save();
    renderApp();
  });

  const orderContainer = card.querySelector("#feature-order-list");
  settings.menuOrder.forEach((featId, idx) => {
    const feat = FEATURE_REGISTRY[featId];
    if (!feat) return;
    const enabled = settings.enabledFeatures[featId] !== false;
    const isSettingsLocked = featId === "settings";

    const row = document.createElement("div");
    row.className = "setting-row";
    row.innerHTML = `
      <div class="row">
        <input type="checkbox" id="toggle-${featId}" ${enabled ? "checked" : ""} ${isSettingsLocked ? "disabled" : ""} />
        <label for="toggle-${featId}" class="author-name">${feat.icon} ${escapeHtml(feat.label)}</label>
      </div>
      <div class="row">
        <button type="button" class="btn btn-sm move-up" ${idx === 0 ? "disabled" : ""} aria-label="${feat.label}を上に移動">↑</button>
        <button type="button" class="btn btn-sm move-down" ${idx === settings.menuOrder.length - 1 ? "disabled" : ""} aria-label="${feat.label}を下に移動">↓</button>
      </div>
    `;

    row.querySelector(`#toggle-${featId}`).addEventListener("change", (e) => {
      settings.enabledFeatures[featId] = e.target.checked;
      store.save();
      renderApp();
    });

    row.querySelector(".move-up").addEventListener("click", () => {
      if (idx > 0) {
        const temp = settings.menuOrder[idx - 1];
        settings.menuOrder[idx - 1] = settings.menuOrder[idx];
        settings.menuOrder[idx] = temp;
        store.save();
        renderApp();
      }
    });

    row.querySelector(".move-down").addEventListener("click", () => {
      if (idx < settings.menuOrder.length - 1) {
        const temp = settings.menuOrder[idx + 1];
        settings.menuOrder[idx + 1] = settings.menuOrder[idx];
        settings.menuOrder[idx] = temp;
        store.save();
        renderApp();
      }
    });

    orderContainer.appendChild(row);
  });

  card.querySelector("#reset-demo-btn").addEventListener("click", () => {
    store.resetMockData();
    location.hash = "#/home";
    renderApp();
  });

  container.appendChild(card);
}

/* ---------------- ルーティング・レイアウト適用 ---------------- */

function getCurrentRoute() {
  const hash = location.hash || "#/home";
  const path = hash.replace(/^#/, "");
  return path.startsWith("/") ? path : "/home";
}

function navigateTo(route) {
  location.hash = `#${route}`;
}

function applyLayoutAndMenu() {
  const { settings, currentUser } = store.state;
  const body = document.body;

  body.classList.remove(
    "layout-left",
    "layout-right",
    "layout-top",
    "layout-bottom",
    "layout-free",
    "label-icon",
    "label-text",
    "label-both"
  );
  body.classList.add(`layout-${settings.menuPosition || "left"}`);
  body.classList.add(`label-${settings.labelMode || "both"}`);

  const navEl = document.getElementById("feature-nav");
  const handleEl = document.getElementById("free-drag-handle");

  if (settings.menuPosition === "free") {
    const x = Math.max(8, Math.min(window.innerWidth - 250, settings.freePos.x));
    const y = Math.max(8, Math.min(window.innerHeight - 160, settings.freePos.y));
    navEl.style.left = `${x}px`;
    navEl.style.top = `${y}px`;
    handleEl.style.left = `${x}px`;
    handleEl.style.top = `${Math.max(4, y - 34)}px`;
  } else {
    navEl.style.left = "";
    navEl.style.top = "";
    handleEl.style.left = "";
    handleEl.style.top = "";
  }

  document.getElementById("current-user-badge").textContent = currentUser.name;

  const currentRoute = getCurrentRoute();
  const navList = document.getElementById("nav-list");
  navList.innerHTML = "";

  const orderedIds = [...settings.menuOrder];
  Object.keys(FEATURE_REGISTRY).forEach((id) => {
    if (!orderedIds.includes(id)) orderedIds.push(id);
  });

  orderedIds.forEach((id) => {
    const feat = FEATURE_REGISTRY[id];
    if (!feat) return;
    if (settings.enabledFeatures[id] === false && id !== "settings") return;

    const li = document.createElement("li");
    li.className = "nav-item";
    li.setAttribute("role", "none");

    const a = document.createElement("a");
    a.className = `nav-link ${currentRoute === feat.route ? "is-active" : ""}`;
    a.href = `#${feat.route}`;
    a.setAttribute("role", "menuitem");
    a.title = feat.label;
    a.innerHTML = `
      <span class="nav-icon" aria-hidden="true">${feat.icon}</span>
      <span class="nav-text">${escapeHtml(feat.label)}</span>
    `;
    li.appendChild(a);
    navList.appendChild(li);
  });
}

function renderApp() {
  applyLayoutAndMenu();

  const currentRoute = getCurrentRoute();
  const matched =
    Object.values(FEATURE_REGISTRY).find((f) => f.route === currentRoute) ||
    FEATURE_REGISTRY.home;

  document.getElementById("page-title").textContent = matched.label;
  const viewContainer = document.getElementById("view-container");
  viewContainer.innerHTML = "";
  matched.render(viewContainer);
}

function setupFreeDrag() {
  const handle = document.getElementById("free-drag-handle");
  let dragging = false;
  let offsetX = 0;
  let offsetY = 0;

  handle.addEventListener("pointerdown", (e) => {
    if (store.state.settings.menuPosition !== "free") return;
    dragging = true;
    handle.setPointerCapture(e.pointerId);
    const rect = handle.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
  });

  handle.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const x = Math.max(8, Math.min(window.innerWidth - 250, e.clientX - offsetX));
    const y = Math.max(40, Math.min(window.innerHeight - 140, e.clientY - offsetY + 34));
    store.state.settings.freePos = { x, y };
    applyLayoutAndMenu();
  });

  const stopDrag = () => {
    if (dragging) {
      dragging = false;
      store.save();
    }
  };

  handle.addEventListener("pointerup", stopDrag);
  handle.addEventListener("pointercancel", stopDrag);
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

window.addEventListener("hashchange", renderApp);
window.addEventListener("resize", applyLayoutAndMenu);
document.addEventListener("DOMContentLoaded", () => {
  setupFreeDrag();
  if (!location.hash) {
    location.hash = "#/home";
  }
  renderApp();
});
