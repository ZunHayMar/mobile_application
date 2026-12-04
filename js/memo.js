"use strict";

window.addEventListener(
  "DOMContentLoaded",
  function () {
    if (typeof localStorage === "undefined") {
      ShowMemoAlert({
        title: "Memo app",
        text: "このブラウザはLocalStorage機能が実装されていません。",
        type: "error",
        allowOutsideClick: false,
      });
      return;
    }

    $("#table1").tablesorter({
      headers: {
        0: { sorter: false },
        3: { sorter: false },
      },
      sortList: [[1, 0]],
    });

    viewStorage();
    saveLocalStorage();
    deleteLocalStorage();
    allClearLocalStorage();
    selectTable();
  },
  false
);

// 1. localStorageからデータを取得してテーブルへ表示
function viewStorage() {
  const list = document.getElementById("list");

  while (list.rows[0]) {
    list.deleteRow(0);
  }

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    const value = localStorage.getItem(key);

    const tr = document.createElement("tr");
    const td1 = document.createElement("td");
    const td2 = document.createElement("td");
    const td3 = document.createElement("td");

    // A：削除用のtdを作る
    const td4 = document.createElement("td");

    const chkbox = document.createElement("input");
    chkbox.type = "checkbox";
    chkbox.name = "chkbox1";

    td1.appendChild(chkbox);
    td2.textContent = key;
    td3.textContent = value;

    tr.appendChild(td1);
    tr.appendChild(td2);
    tr.appendChild(td3);

    // B：削除用のtdを行に追加する
    tr.appendChild(td4);

    // C：ごみ箱アイコンを表示する
    const trash = document.createElement("img");
    trash.src = "img/trash_icon.png";
    trash.alt = "削除";
    trash.className = "trash";
    td4.appendChild(trash);

    list.appendChild(tr);
  }

  $("#table1").trigger("update");
}

// 2. localStorageへ保存
function saveLocalStorage() {
  const save = document.getElementById("save");

  save.addEventListener(
    "click",
    function (e) {
      e.preventDefault();

      const key = document.getElementById("textKey").value;
      const value = document.getElementById("textMemo").value;

      // 値の入力チェック
      if (key === "" || value === "") {
        ShowMemoAlert({
          title: "Memo app",
          text: "Key、Memoはいずれも必須です。",
          type: "error",
          allowOutsideClick: false,
        });
        return;
      }

      const w_msg =
        "LocalStorageに「" + key + "：" + value + "」を保存（save）しますか？";

      ShowMemoAlert({
        title: "Memo app",
        text: w_msg,
        type: "question",
        showCancelButton: true,
        confirmButtonText: "OK",
        cancelButtonText: "Cancel",
        allowOutsideClick: false,
      }).then(function (result) {
        // OKを押されたとき、保存する
        if (result.value === true) {
          localStorage.setItem(key, value);

          viewStorage();

          ShowMemoAlert({
            title: "Memo app",
            text:
              "LocalStorageに「" + key + "：" + value + "」を保存しました。",
            type: "success",
            allowOutsideClick: false,
          });

          document.getElementById("textKey").value = "";
          document.getElementById("textMemo").value = "";
        }
      });
    },
    false
  );
}

// 3. 選択されているデータを削除
function deleteLocalStorage() {
  const deleteBtn = document.getElementById("delete");

  deleteBtn.addEventListener(
    "click",
    function (e) {
      e.preventDefault();

      const w_cnt = selectCheckBox("del");

      if (w_cnt < 1) {
        return;
      }

      // 確認メッセージを出す前に、削除するキーを取得
      const keys = [];
      const list = document.getElementById("list");

      for (let i = 0; i < list.rows.length; i++) {
        const row = list.rows[i];
        const chkbox = row.querySelector("input[name='chkbox1']");

        if (chkbox && chkbox.checked) {
          keys.push(row.cells[1].textContent);
        }
      }

      ShowMemoAlert({
        title: "Memo app",
        text:
          "LocalStorageから選択されている" +
          w_cnt +
          "件を削除（delete）しますか？",
        type: "question",
        showCancelButton: true,
        confirmButtonText: "OK",
        cancelButtonText: "Cancel",
        allowOutsideClick: false,
      }).then(function (result) {
        if (result.value === true) {
          for (let i = 0; i < keys.length; i++) {
            localStorage.removeItem(keys[i]);
          }

          viewStorage();

          document.getElementById("textKey").value = "";
          document.getElementById("textMemo").value = "";

          ShowMemoAlert({
            title: "Memo app",
            text:
              "LocalStorageから" + keys.length + "件を削除（delete）しました。",
            type: "success",
            allowOutsideClick: false,
          });
        }
      });
    },
    false
  );

  // version-up5 add-str
  // D：親要素のtable1で、ごみ箱アイコンのクリックを受け取る
  const table1 = document.getElementById("table1");

  table1.addEventListener(
    "click",
    function (e) {
      if (e.target.classList.contains("trash") === true) {
        const tr = e.target.parentNode.parentNode;
        const key = tr.cells[1].textContent;
        const value = tr.cells[2].textContent;

        ShowMemoAlert({
          title: "Memo app",
          text:
            "LocalStorageから「" +
            key +
            "：" +
            value +
            "」を削除（delete）しますか？",
          type: "question",
          showCancelButton: true,
          confirmButtonText: "OK",
          cancelButtonText: "Cancel",
          allowOutsideClick: false,
        }).then(function (result) {
          if (result.value === true) {
            localStorage.removeItem(key);

            viewStorage();

            document.getElementById("textKey").value = "";
            document.getElementById("textMemo").value = "";

            ShowMemoAlert({
              title: "Memo app",
              text:
                "LocalStorageから「" +
                key +
                "：" +
                value +
                "」を削除（delete）しました。",
              type: "success",
              allowOutsideClick: false,
            });
          }
        });
      }
    },
    false
  );
  // version-up5 add-end
}

// 4. localStorageからすべて削除
function allClearLocalStorage() {
  const allClear = document.getElementById("allclear");

  allClear.addEventListener(
    "click",
    function (e) {
      e.preventDefault();

      ShowMemoAlert({
        title: "Memo app",
        text: "すべてのメモを削除しますか？",
        type: "question",
        showCancelButton: true,
        confirmButtonText: "OK",
        cancelButtonText: "Cancel",
        allowOutsideClick: false,
      }).then(function (result) {
        if (result.value === true) {
          localStorage.clear();

          viewStorage();

          document.getElementById("textKey").value = "";
          document.getElementById("textMemo").value = "";

          ShowMemoAlert({
            title: "Memo app",
            text: "すべてのメモを削除しました。",
            type: "success",
            allowOutsideClick: false,
          });
        }
      });
    },
    false
  );
}

// 5. データ選択
function selectTable() {
  const select = document.getElementById("select");

  select.addEventListener(
    "click",
    function (e) {
      e.preventDefault();

      selectCheckBox("select");
    },
    false
  );
}

// テーブルからデータ選択
function selectCheckBox(mode) {
  let w_cnt = 0;
  let w_textKey = "";
  let w_textMemo = "";

  const list = document.getElementById("list");

  for (let i = 0; i < list.rows.length; i++) {
    const row = list.rows[i];
    const chkbox = row.querySelector("input[name='chkbox1']");

    if (chkbox && chkbox.checked) {
      if (w_cnt === 0) {
        w_textKey = row.cells[1].textContent;
        w_textMemo = row.cells[2].textContent;
      }

      w_cnt++;
    }
  }

  if (mode === "select") {
    if (w_cnt === 1) {
      document.getElementById("textKey").value = w_textKey;
      document.getElementById("textMemo").value = w_textMemo;
    } else {
      ShowMemoAlert({
        title: "Memo app",
        text: "1つ選択（select）してください。",
        type: "error",
        allowOutsideClick: false,
      });
    }
  }

  if (mode === "del" && w_cnt === 0) {
    ShowMemoAlert({
      title: "Memo app",
      text: "1つ以上選択（select）してください。",
      type: "error",
      allowOutsideClick: false,
    });
  }

  return w_cnt;
}

function ShowMemoAlert(options) {
  const themes = {
    question: {
      image: "img/confirm.png",
      sound: "sound/confirm.mp3",
    },
    error: {
      image: "img/error.png",
      sound: "sound/error.mp3",
    },
    success: {
      image: "img/success.png",
      sound: "sound/success.mp3",
    },
  };

  const theme = themes[options.type];

  if (theme) {
    // 背景画像を設定する
    options.background = `#fffaf5 url("${theme.image}") center / 100% 100% no-repeat`;

    // 効果音を再生する
    const audio = new Audio(theme.sound);
    audio.play().catch(function (error) {
      console.warn("効果音を再生できませんでした。", error);
    });
  }

  // メッセージとボタンを表示する
  return Swal.fire(options);
}
