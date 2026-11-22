
'use strict';

// 공통으로 사용되는 API, 헤더, 로그인 상태, 게시판 및 문의 처리 코드
const API = '/api';
const $ = (id) => document.getElementById(id);
const page = document.body.dataset.page || 'index';
let currentUser = null;
let csrfToken = '';

function create(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value !== undefined) element.textContent = value;
  return element;
}

function setMessage(id, message) {
  const element = $(id);
  if (element) element.textContent = message;
}

function dateText(date) {
  return date ? new Date(date).toLocaleString('ko-KR') : '';
}

function getCookie(name) {
  const found = document.cookie.split('; ')
    .find(x => x.startsWith(name + '='));
  return found
    ? decodeURIComponent(found.substring(name.length + 1))
    : '';
}

async function loadCsrf() {
  const result = await fetch(`${API}/csrf`, {
    credentials: 'same-origin'
  });

  if (!result.ok) {
    throw new Error('보안 토큰을 불러오지 못했습니다. 서버를 확인하세요.');
  }

  csrfToken = await result.text();
}

async function api(path, method = 'GET', data) {
  if (method !== 'GET' && !csrfToken) {
    await loadCsrf();
  }

  const headers = {};

  if (data !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (method !== 'GET') {
    headers['X-XSRF-TOKEN'] = getCookie('XSRF-TOKEN') || csrfToken;
  }

  let response;

  try {
    response = await fetch(`${API}${path}`, {
      method,
      headers,
      credentials: 'same-origin',
      body: data === undefined ? undefined : JSON.stringify(data)
    });
  } catch {
    throw new Error(
      '서버에 연결할 수 없습니다. 서버 실행 및 /api 경로를 확인하세요.'
    );
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(
      body.error || `요청에 실패했습니다. (${response.status})`
    );
  }

  if (response.status === 204) return null;

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

function currentFile() {
  const value = location.pathname.split('/').pop() || 'index.html';
  return value.endsWith('.html') ? value : 'index.html';
}

function loginUrl() {
  const next = currentFile() + location.search;
  return `login.html?next=${encodeURIComponent(next)}`;
}

function safeNext() {
  const target = new URLSearchParams(location.search)
    .get('next') || 'index.html';

  // 외부 사이트·프로토콜로의 이동 금지
  return /^(index|about|download|guide|board|qna|write|post|faq|contact)\.html(?:\?[A-Za-z0-9=&_%.-]*)?$/.test(target)
    ? target : 'index.html';
}

function boardUrl(category) {
  return category === 'QNA' ? 'qna.html' : 'board.html';
}

function navLink(file, label, pageName) {
  return `<a href="${file}"${
    page === pageName
      ? ' aria-current="page" class="active"'
      : ''
  }>${label}</a>`;
}

// ========================
// 공통 상단 메뉴
// ========================

function renderLayout() {
  $('siteHeader').innerHTML = `
    <a class="logo" href="index.html">
      ◈ Comics<span>Open</span>
    </a>

    <nav class="site-nav" aria-label="메인 메뉴">
      ${navLink('index.html', '홈', 'index')}
      ${navLink('about.html', '소개', 'about')}
      ${navLink('download.html', '다운로드', 'download')}
      ${navLink('board.html', '게시판', 'board')}

      <details class="dropdown">
        <summary>고객지원</summary>
        <div class="dropdown-menu">
          ${navLink('qna.html', 'Q&amp;A 게시판', 'qna')}
          ${navLink('faq.html', '자주 묻는 질문', 'faq')}
          ${navLink('contact.html', '1:1 문의 / 버그 제보', 'contact')}
        </div>
      </details>
    </nav>

    <div class="account-actions" id="accountActions">
      <a class="outline" href="login.html">로그인</a>
      <a class="primary" href="signup.html">회원가입</a>
    </div>
  `;

  $('siteFooter').innerHTML = `
    <span>© 2026 Comics Open · Graduation Project</span>
    <a href="https://github.com/SeokYeong-Hong/comics-open"
       target="_blank"
       rel="noopener noreferrer">GitHub</a>
  `;

  document.addEventListener('click', (event) => {
    const dropdown = document.querySelector('.dropdown');
    if (dropdown && !dropdown.contains(event.target)) {
      dropdown.open = false;
    }
  });
}

// ========================
// 회원 정보 및 로그인 상태
// ========================

function renderAccount() {
  const target = $('accountActions');
  target.replaceChildren();

  if (currentUser) {
    target.append(
      create('span', 'nickname', `${currentUser.nickname}님`)
    );

    const button = create('button', 'outline', '로그아웃');
    button.type = 'button';

    button.addEventListener('click', async () => {
      try {
        await api('/auth/logout', 'POST');
        currentUser = null;
        csrfToken = '';
        location.href = 'index.html';
      } catch (error) {
        alert(error.message);
      }
    });

    target.append(button);
  } else {
    const login = create('a', 'outline', '로그인');
    login.href = 'login.html';

    const signup = create('a', 'primary', '회원가입');
    signup.href = 'signup.html';

    target.append(login, signup);
  }
}

async function loadCurrentUser() {
  try {
    currentUser = await api('/auth/me');
  } catch {
    currentUser = null;
  }

  renderAccount();
}

function requireLogin(messageId) {
  if (currentUser) return true;

  setMessage(
    messageId,
    '로그인이 필요합니다. 로그인 페이지로 이동해 주세요.'
  );

  if (!$(messageId)?.querySelector('a')) {
    const message = $(messageId);

    if (message) {
      const link = create('a', 'text-link', ' 로그인 →');
      link.href = loginUrl();
      message.append(link);
    }
  }

  return false;
}

// ========================
// 로그인 및 회원가입
// ========================

function initAccountPages() {
  const loginForm = $('loginForm');

  if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      try {
        await api('/auth/login', 'POST', {
          email: $('accountEmail').value.trim(),
          password: $('accountPassword').value
        });

        location.href = safeNext();
      } catch (error) {
        setMessage('accountMessage', error.message);
      }
    });
  }

  const signupForm = $('signupForm');

  if (signupForm) {
    signupForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      try {
        await api('/auth/signup', 'POST', {
          nickname: $('accountName').value.trim(),
          email: $('accountEmail').value.trim(),
          password: $('accountPassword').value
        });

        location.href = 'login.html';
      } catch (error) {
        setMessage('accountMessage', error.message);
      }
    });
  }
}

// ========================
// 게시판 목록
// ========================

async function loadPostList() {
  const list = $('postList');
  if (!list) return;

  const category = page === 'qna' ? 'QNA' : 'BOARD';

  try {
    const posts = await api(`/posts?category=${category}`);
    list.replaceChildren();

    if (posts.length === 0) {
      list.append(
        create('div', 'empty-state', '아직 등록된 게시글이 없습니다.')
      );
      return;
    }

    for (const post of posts) {
      const item = create('article', 'post-row');

      const title = create('a', 'post-title', post.title);
      title.href = `post.html?id=${encodeURIComponent(post.id)}`;

      const summary = create(
        'p',
        'post-summary',
        post.content.length > 120
          ? post.content.slice(0, 120) + '…'
          : post.content
      );

      const meta = create(
        'small',
        'post-meta',
        `${post.author} · ${dateText(post.createdAt)}`
      );

      item.append(title, summary, meta);
      list.append(item);
    }
  } catch (error) {
    list.textContent =
      `게시글을 불러오지 못했습니다: ${error.message}`;
  }
}

// ========================
// 게시글 작성 및 수정
// ========================

async function initWritePage() {
  const form = $('postForm');
  if (!form) return;

  const params = new URLSearchParams(location.search);

  let category =
    params.get('category') === 'QNA' ? 'QNA' : 'BOARD';

  const editId = params.get('edit');

  $('postCategory').value = category;
  $('writeCancel').href = boardUrl(category);

  $('postCategory').addEventListener('change', () => {
    category = $('postCategory').value;
    $('writeCancel').href = boardUrl(category);
  });

  if (!currentUser) {
    $('writeLoginNotice').hidden = false;
    $('writeLoginLink').href = loginUrl();
    form.hidden = true;
    return;
  }

  if (editId) {
    try {
      const posts = await api('/posts');
      const post = posts.find(p => String(p.id) === editId);

      if (!post) {
        throw new Error('게시글을 찾을 수 없습니다.');
      }

      if (Number(post.authorId) !== Number(currentUser.id)) {
        throw new Error('본인의 글만 수정할 수 있습니다.');
      }

      $('writeHeading').textContent = '게시글 수정';
      $('postTitle').value = post.title;
      $('postContent').value = post.content;
      $('postCategory').value = post.category;
      $('postCategory').disabled = true;

      category = post.category;
      $('writeCancel').href = `post.html?id=${post.id}`;
      $('postSubmit').textContent = '수정 완료';
    } catch (error) {
      form.hidden = true;
      $('writeLoginNotice').hidden = false;
      $('writeLoginNotice').textContent = error.message;
      return;
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!requireLogin('postMessage')) return;

    const data = {
      title: $('postTitle').value.trim(),
      content: $('postContent').value.trim(),
      category
    };

    if (!data.title || !data.content) {
      setMessage('postMessage', '제목과 내용을 입력해 주세요.');
      return;
    }

    try {
      const result = await api(
        editId ? `/posts/${editId}` : '/posts',
        editId ? 'PUT' : 'POST',
        data
      );

      location.href = `post.html?id=${encodeURIComponent(result.id)}`;
    } catch (error) {
      setMessage('postMessage', error.message);
    }
  });
}

// ========================
// 게시글 상세 페이지 및 댓글
// ========================

async function initDetailPage() {
  const detail = $('postDetail');
  if (!detail) return;

  const id = new URLSearchParams(location.search).get('id');

  if (!id || !/^\d+$/.test(id)) {
    detail.textContent = '올바르지 않은 게시글 주소입니다.';
    return;
  }

  let post;

  try {
    const posts = await api('/posts');
    post = posts.find(p => String(p.id) === id);

    if (!post) {
      throw new Error('게시글을 찾을 수 없습니다.');
    }

    detail.replaceChildren();

    detail.append(
      create('h2', '', post.title),
      create(
        'p',
        'post-meta',
        `${post.author} · ${dateText(post.createdAt)}`
      ),
      create('div', 'post-body', post.content)
    );

    $('backToBoard').href = boardUrl(post.category);

    if (
      currentUser &&
      Number(currentUser.id) === Number(post.authorId)
    ) {
      $('editPostLink').hidden = false;
      $('editPostLink').href = `write.html?edit=${post.id}`;

      $('deletePostButton').hidden = false;

      $('deletePostButton').addEventListener('click', async () => {
        if (!confirm('게시글과 댓글을 삭제할까요?')) return;

        try {
          await api(`/posts/${id}`, 'DELETE');
          location.href = boardUrl(post.category);
        } catch (error) {
          alert(error.message);
        }
      });
    }
  } catch (error) {
    detail.textContent = error.message;
    $('commentForm').hidden = true;
    $('commentList').textContent = '';
    return;
  }

  async function loadComments() {
    const area = $('commentList');

    try {
      const comments = await api(`/posts/${id}/comments`);
      area.replaceChildren();

      if (!comments.length) {
        area.append(
          create('p', 'muted', '아직 댓글이 없습니다.')
        );
        return;
      }

      for (const comment of comments) {
        const item = create('article', 'comment-item');

        item.append(
          create(
            'small',
            'post-meta',
            `${comment.author} · ${dateText(comment.createdAt)}`
          )
        );

        item.append(
          create('p', 'post-body', comment.content)
        );

        if (
          currentUser &&
          Number(currentUser.id) === Number(comment.authorId)
        ) {
          const button = create(
            'button',
            'text-button danger-text',
            '삭제'
          );

          button.type = 'button';

          button.addEventListener('click', async () => {
            if (!confirm('댓글을 삭제할까요?')) return;

            try {
              await api(
                `/posts/${id}/comments/${comment.id}`,
                'DELETE'
              );
              await loadComments();
            } catch (error) {
              setMessage('commentMessage', error.message);
            }
          });

          item.append(button);
        }

        area.append(item);
      }
    } catch (error) {
      area.textContent =
        `댓글 조회 실패: ${error.message}`;
    }
  }

  await loadComments();

  $('commentForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!requireLogin('commentMessage')) return;

    const content = $('commentContent').value.trim();

    if (!content) {
      setMessage('commentMessage', '댓글을 입력해 주세요.');
      return;
    }

    try {
      await api(
        `/posts/${id}/comments`,
        'POST',
        { content }
      );

      $('commentContent').value = '';
      setMessage('commentMessage', '댓글을 등록했습니다.');
      await loadComments();
    } catch (error) {
      setMessage('commentMessage', error.message);
    }
  });
}

// ========================
// 1:1 문의 및 버그 제보
// ========================

async function initContactPage() {
  const form = $('ticketForm');
  if (!form) return;

  if (
    new URLSearchParams(location.search).get('type') === 'BUG'
  ) {
    $('ticketType').value = 'BUG';
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!requireLogin('ticketMessage')) return;

    try {
      await api('/tickets', 'POST', {
        type: $('ticketType').value,
        title: $('ticketTitle').value.trim(),
        content: $('ticketContent').value.trim()
      });

      form.reset();
      setMessage('ticketMessage', '문의가 접수되었습니다.');
      await loadTickets();
    } catch (error) {
      setMessage('ticketMessage', error.message);
    }
  });

  async function loadTickets() {
    const area = $('ticketList');

    if (!currentUser) {
      area.replaceChildren(
        create(
          'p',
          'muted',
          '로그인하면 본인의 문의 내역을 확인할 수 있습니다.'
        )
      );
      return;
    }

    try {
      const tickets = await api('/tickets/mine');
      area.replaceChildren();

      if (!tickets.length) {
        area.append(
          create('p', 'muted', '아직 접수한 문의가 없습니다.')
        );
        return;
      }

      for (const ticket of tickets) {
        const entry = create('article', 'ticket-entry');

        entry.append(
          create(
            'small',
            'ticket-type',
            `${ticket.type === 'BUG' ? '버그 제보' : '1:1 문의'} · ${ticket.status}`
          )
        );

        entry.append(
          create('h3', '', ticket.title)
        );

        entry.append(
          create('p', 'post-body', ticket.content)
        );

        entry.append(
          create(
            'small',
            'post-meta',
            dateText(ticket.createdAt)
          )
        );

        area.append(entry);
      }
    } catch (error) {
      area.textContent =
        `문의 내역 조회 실패: ${error.message}`;
    }
  }

  await loadTickets();
}

// ========================
// 페이지 초기화
// ========================

async function init() {
  renderLayout();
  await loadCurrentUser();

  initAccountPages();

  await Promise.all([
    loadPostList(),
    initWritePage(),
    initDetailPage(),
    initContactPage()
  ]);
}

init().catch(error => {
  console.error(error);

  const area =
    $('postList') ||
    $('postDetail') ||
    $('ticketList');

  if (area) {
    area.textContent =
      `페이지를 불러오지 못했습니다: ${error.message}`;
  }
});
