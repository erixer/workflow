-- FlowSpace v1. Run after migration and creation of the eight confirmed Auth accounts.
-- Edit only this email list to map existing test users. Never run against production.
begin;
do $seed$
declare
 emails text[] := array['fs.owner@example.com', 'fs.admin@example.com', 'fs.manager@example.com', 'fs.designer@example.com', 'fs.developer@example.com', 'fs.guest@example.com', 'fs.external@example.com', 'fs.invite@example.com'];
 user_id uuid; seen uuid[] := array[]::uuid[]; item jsonb; n integer;
 stamp timestamptz := now();
 content text := $data$[
  {
    "id": "2b15e3f2-1c36-48bf-ad93-848124b9c4a5",
    "version": 0,
    "name": "Studio Ruang · Seed",
    "members": {
      "__USER0__": {
        "id": "__USER0__",
        "name": "Alya Putri",
        "role": "owner"
      },
      "__USER1__": {
        "id": "__USER1__",
        "name": "Bagas Raka",
        "role": "admin"
      },
      "__USER2__": {
        "id": "__USER2__",
        "name": "Citra Dewi",
        "role": "member"
      },
      "__USER3__": {
        "id": "__USER3__",
        "name": "Dimas Adi",
        "role": "member"
      },
      "__USER4__": {
        "id": "__USER4__",
        "name": "Eka Sari",
        "role": "member"
      },
      "__USER5__": {
        "id": "__USER5__",
        "name": "Farah Ayu",
        "role": "guest"
      }
    },
    "owner": "__USER0__",
    "alerts": [
      {
        "user": "__USER0__",
        "project": "eef91b50-c4b4-49a6-a4ad-d73ab419b416",
        "task": "52729416-e5fc-40c9-acdb-50244d9ab730",
        "id": "29270d73-6894-48b8-abbc-f23916af8843",
        "read": false
      },
      {
        "user": "__USER1__",
        "project": "eef91b50-c4b4-49a6-a4ad-d73ab419b416",
        "task": "52729416-e5fc-40c9-acdb-50244d9ab730",
        "id": "2d4fa303-444b-464e-ab03-bd47f186e8c0",
        "read": false
      },
      {
        "user": "__USER1__",
        "project": "eef91b50-c4b4-49a6-a4ad-d73ab419b416",
        "task": "6112fc50-f6fd-4796-ab97-9484ccc93b9f",
        "id": "aba1a6f6-8ba5-4cd7-a19e-c4ecc2ff708b",
        "read": false
      },
      {
        "user": "__USER3__",
        "project": "eef91b50-c4b4-49a6-a4ad-d73ab419b416",
        "task": "09210a3c-3cb4-4328-a5c9-bd5d71644ed1",
        "id": "29e77399-6f23-406b-a715-385e8407f71d",
        "read": false
      },
      {
        "user": "__USER4__",
        "project": "eef91b50-c4b4-49a6-a4ad-d73ab419b416",
        "task": "09210a3c-3cb4-4328-a5c9-bd5d71644ed1",
        "id": "220b9f1c-92a5-48a0-a18a-103f650d8412",
        "read": false
      },
      {
        "user": "__USER4__",
        "project": "eef91b50-c4b4-49a6-a4ad-d73ab419b416",
        "task": "c8677567-cc0d-49be-abc3-79e33d390fb7",
        "id": "31cd2746-a005-44a1-a803-586a04fcc61e",
        "read": false
      },
      {
        "user": "__USER0__",
        "project": "eef91b50-c4b4-49a6-a4ad-d73ab419b416",
        "task": "78c89d93-6c29-4413-a852-e7d101746866",
        "id": "6ced1402-fb55-41be-a820-0b83ebc103d8",
        "read": false
      },
      {
        "user": "__USER1__",
        "project": "eef91b50-c4b4-49a6-a4ad-d73ab419b416",
        "task": "0ce41f42-2c59-4b99-a8b8-70cf04e6a308",
        "id": "3fa153bf-4192-4ed6-a497-f1d312e84b75",
        "read": true
      },
      {
        "user": "__USER2__",
        "project": "eef91b50-c4b4-49a6-a4ad-d73ab419b416",
        "task": "0ce41f42-2c59-4b99-a8b8-70cf04e6a308",
        "id": "3a963cb5-dd19-4922-a635-e74368902945",
        "read": true
      },
      {
        "user": "__USER2__",
        "project": "eef91b50-c4b4-49a6-a4ad-d73ab419b416",
        "task": "6fe5bd27-05dc-4670-a580-ab6791a2225b",
        "id": "bd8fee16-2978-4233-a553-ae82ef71e00d",
        "read": true
      },
      {
        "user": "__USER3__",
        "project": "eef91b50-c4b4-49a6-a4ad-d73ab419b416",
        "task": "705f37ef-ef5f-4138-a4fc-5e3ab230bd6e",
        "id": "7bf3c412-08e1-424e-ab35-774771f307cb",
        "read": true
      },
      {
        "user": "__USER4__",
        "project": "eef91b50-c4b4-49a6-a4ad-d73ab419b416",
        "task": "6e739aeb-1869-4589-ad19-eebad61f82fd",
        "id": "7100ddb5-14f6-462d-ac24-19005f1fa5a2",
        "read": true
      },
      {
        "user": "__USER0__",
        "project": "eef91b50-c4b4-49a6-a4ad-d73ab419b416",
        "task": "6e739aeb-1869-4589-ad19-eebad61f82fd",
        "id": "0f4553c6-7ada-4882-aec0-b7cc66c90986",
        "read": true
      },
      {
        "user": "__USER0__",
        "project": "eef91b50-c4b4-49a6-a4ad-d73ab419b416",
        "task": "ab696bee-6854-4d57-a43f-31ad783482ff",
        "id": "1d677f75-74fd-4e64-abf9-7b40ccb5d774",
        "read": true
      },
      {
        "user": "__USER1__",
        "project": "eef91b50-c4b4-49a6-a4ad-d73ab419b416",
        "task": "a4ee4b54-a120-40f5-a385-876af7f0223f",
        "id": "b17e5b64-4b29-45f5-a201-3d2838f83b0c",
        "read": true
      },
      {
        "user": "__USER2__",
        "project": "8996759a-2eb6-48ee-ad68-5525768ed28b",
        "task": "eebaa093-7380-4dcd-afeb-ed872c7d3477",
        "id": "66b99006-fd60-4825-adaa-017ceebc7a6b",
        "read": false
      },
      {
        "user": "__USER0__",
        "project": "8996759a-2eb6-48ee-ad68-5525768ed28b",
        "task": "eebaa093-7380-4dcd-afeb-ed872c7d3477",
        "id": "ea408ffb-5c43-4586-ad8b-fcaab3482352",
        "read": false
      },
      {
        "user": "__USER0__",
        "project": "8996759a-2eb6-48ee-ad68-5525768ed28b",
        "task": "1b9bd8f4-704a-420b-ac19-53d994d04713",
        "id": "cf2023bb-c825-43c6-ab38-3ff56dda4801",
        "read": false
      },
      {
        "user": "__USER2__",
        "project": "8996759a-2eb6-48ee-ad68-5525768ed28b",
        "task": "4439e294-d48a-4281-a0d4-872142426c33",
        "id": "fcad6a0b-93d3-4f84-a57d-cdd173726d5f",
        "read": false
      },
      {
        "user": "__USER0__",
        "project": "8996759a-2eb6-48ee-ad68-5525768ed28b",
        "task": "4439e294-d48a-4281-a0d4-872142426c33",
        "id": "694d2065-aa4a-4851-a33e-8d0408927c81",
        "read": false
      },
      {
        "user": "__USER0__",
        "project": "8996759a-2eb6-48ee-ad68-5525768ed28b",
        "task": "74d86374-ab77-4448-a6e1-a293c44affc1",
        "id": "72b4adae-3a45-4b26-a48e-ed99c057cdc4",
        "read": false
      },
      {
        "user": "__USER4__",
        "project": "8996759a-2eb6-48ee-ad68-5525768ed28b",
        "task": "55109bc0-df82-4eb3-a1fe-e43c1413563f",
        "id": "b7dacf7a-58f1-4fb9-ac7b-591ed3316e6f",
        "read": false
      },
      {
        "user": "__USER2__",
        "project": "8996759a-2eb6-48ee-ad68-5525768ed28b",
        "task": "3416478a-f514-4c3a-a275-a6d6eeb130d5",
        "id": "dcd92f68-4c99-4f3f-a801-1d9ab3bbc9f7",
        "read": true
      },
      {
        "user": "__USER0__",
        "project": "8996759a-2eb6-48ee-ad68-5525768ed28b",
        "task": "3416478a-f514-4c3a-a275-a6d6eeb130d5",
        "id": "438b1ce4-0069-44dc-a779-88312c899425",
        "read": true
      },
      {
        "user": "__USER0__",
        "project": "8996759a-2eb6-48ee-ad68-5525768ed28b",
        "task": "4292a9b3-d6b6-4181-a757-fdc6b8623dac",
        "id": "ae33dd67-febc-48c6-aaac-d90b09c00406",
        "read": true
      },
      {
        "user": "__USER4__",
        "project": "8996759a-2eb6-48ee-ad68-5525768ed28b",
        "task": "b5e772b0-3e0e-4bb4-ac52-80633cefebb0",
        "id": "16ce2d79-8bb9-41f2-a13b-771c3e561c46",
        "read": true
      },
      {
        "user": "__USER2__",
        "project": "8996759a-2eb6-48ee-ad68-5525768ed28b",
        "task": "82115a78-148e-4ea4-a16f-49c68473567f",
        "id": "3bfb6fe0-eddf-4df3-a768-22e9519c512a",
        "read": true
      },
      {
        "user": "__USER0__",
        "project": "8996759a-2eb6-48ee-ad68-5525768ed28b",
        "task": "82115a78-148e-4ea4-a16f-49c68473567f",
        "id": "598128ec-f12f-4e5a-ae7c-3e37db23573d",
        "read": true
      },
      {
        "user": "__USER0__",
        "project": "8996759a-2eb6-48ee-ad68-5525768ed28b",
        "task": "f3baa39b-b855-442d-a164-4627a0b72e48",
        "id": "21da3cb1-582f-42d1-a13b-9e8058609d3b",
        "read": true
      },
      {
        "user": "__USER4__",
        "project": "8996759a-2eb6-48ee-ad68-5525768ed28b",
        "task": "05491bd6-c2a6-4e1b-aa63-e5fb5ab333fc",
        "id": "0d1ef34d-532a-42d6-aa02-8fef755324c3",
        "read": true
      },
      {
        "user": "__USER1__",
        "project": "64954b1d-bd9d-4582-a6bf-0dede67034e2",
        "task": "7939e91d-eeb2-4ebe-a037-92aee3833074",
        "id": "17596d5b-d834-4e86-a5a7-5e66fa7f981b",
        "read": false
      },
      {
        "user": "__USER0__",
        "project": "64954b1d-bd9d-4582-a6bf-0dede67034e2",
        "task": "7939e91d-eeb2-4ebe-a037-92aee3833074",
        "id": "e281ec88-74f1-4fe9-adde-dc30d47f6cdb",
        "read": false
      },
      {
        "user": "__USER0__",
        "project": "64954b1d-bd9d-4582-a6bf-0dede67034e2",
        "task": "bd956bf6-d98f-497f-a19d-695747d8c567",
        "id": "8ed9d5a4-7bf2-42c3-aeea-05dc6f36bd63",
        "read": false
      },
      {
        "user": "__USER1__",
        "project": "64954b1d-bd9d-4582-a6bf-0dede67034e2",
        "task": "70cfc532-51b5-4042-ac08-f0eb6911aeb3",
        "id": "38b40fd2-79bb-4f78-abe0-be6f9f049013",
        "read": false
      },
      {
        "user": "__USER0__",
        "project": "64954b1d-bd9d-4582-a6bf-0dede67034e2",
        "task": "70cfc532-51b5-4042-ac08-f0eb6911aeb3",
        "id": "462dfa2d-2e9d-4e93-af4f-386d8fad9d44",
        "read": false
      },
      {
        "user": "__USER0__",
        "project": "64954b1d-bd9d-4582-a6bf-0dede67034e2",
        "task": "065c993b-b2dc-484b-aa23-a95df6a75b69",
        "id": "b2ee6c88-f52e-4bd1-a527-90b3a85e15f1",
        "read": false
      },
      {
        "user": "__USER3__",
        "project": "64954b1d-bd9d-4582-a6bf-0dede67034e2",
        "task": "74a5b01c-b122-498f-a164-9c45faf11bee",
        "id": "14f526cd-d25c-46fa-aa53-9417c1d8011b",
        "read": false
      },
      {
        "user": "__USER1__",
        "project": "64954b1d-bd9d-4582-a6bf-0dede67034e2",
        "task": "e7073821-99d8-4496-a050-256b608ad56b",
        "id": "8c060e47-95a7-4115-a19d-693ec51f35e5",
        "read": true
      },
      {
        "user": "__USER0__",
        "project": "64954b1d-bd9d-4582-a6bf-0dede67034e2",
        "task": "e7073821-99d8-4496-a050-256b608ad56b",
        "id": "515b82d6-ccfe-459f-a234-b813a45723e5",
        "read": true
      },
      {
        "user": "__USER0__",
        "project": "64954b1d-bd9d-4582-a6bf-0dede67034e2",
        "task": "38027f76-ab57-4171-a4b3-75f138a6144d",
        "id": "1a02f3a4-c8a1-4b25-a4f4-cfc5e2da85b5",
        "read": true
      },
      {
        "user": "__USER3__",
        "project": "64954b1d-bd9d-4582-a6bf-0dede67034e2",
        "task": "25563634-682c-48bd-a7b6-d2e9889f76cb",
        "id": "607751d4-a559-4dce-afde-200dde60f00b",
        "read": true
      },
      {
        "user": "__USER1__",
        "project": "64954b1d-bd9d-4582-a6bf-0dede67034e2",
        "task": "abdfb8a9-ac48-4599-a0f4-a5b8484dcefd",
        "id": "904e71cb-143f-4cae-af2d-41aa69b71eca",
        "read": true
      },
      {
        "user": "__USER0__",
        "project": "64954b1d-bd9d-4582-a6bf-0dede67034e2",
        "task": "abdfb8a9-ac48-4599-a0f4-a5b8484dcefd",
        "id": "7955d39b-44f6-4b12-a816-717cb2b5974b",
        "read": true
      },
      {
        "user": "__USER0__",
        "project": "64954b1d-bd9d-4582-a6bf-0dede67034e2",
        "task": "d662ba56-ed30-4206-af80-5a943785e8f2",
        "id": "2dbfbce9-bf0f-48ae-a130-4343104bb3c3",
        "read": true
      },
      {
        "user": "__USER3__",
        "project": "64954b1d-bd9d-4582-a6bf-0dede67034e2",
        "task": "62857f2a-5d8c-4cde-ad7f-35895d5ed0f7",
        "id": "12f42d8e-63c5-4d9f-a0f2-5b00c6341e42",
        "read": true
      }
    ],
    "requests": [],
    "invites": [
      {
        "email": "fs.invite@example.com",
        "guest": false,
        "hash": "__HASH__",
        "expires": -9999999999
      }
    ],
    "projects": [
      {
        "id": "eef91b50-c4b4-49a6-a4ad-d73ab419b416",
        "name": "Website Redesign",
        "roles": {
          "__USER0__": "manager",
          "__USER1__": "member",
          "__USER2__": "member",
          "__USER3__": "member",
          "__USER4__": "member"
        },
        "columns": [
          {
            "id": "7a625829-db68-4260-a371-52a87b9d0b06",
            "name": "To Do",
            "done": false
          },
          {
            "id": "a2d8fea8-b8e0-4a52-a2f8-e58abe01f078",
            "name": "In Progress",
            "done": false
          },
          {
            "id": "012ca24a-ada4-4041-a853-2e8d14bdfacd",
            "name": "Review",
            "done": false
          },
          {
            "id": "a6fb26ac-cefa-4325-a430-2ad8864e4ab7",
            "name": "Done",
            "done": true
          }
        ],
        "messages": [
          {
            "id": "fa2f4450-4ac1-44d0-a81c-504e08f21a45",
            "time": "__TIME-5760__",
            "author": "__USER0__",
            "text": "Selamat pagi, kita mulai sprint Website Redesign."
          },
          {
            "id": "6efa1077-ad55-4ab7-a4e9-eb0fa667a5e4",
            "time": "__TIME-5640__",
            "author": "__USER1__",
            "text": "Tolong prioritaskan desain hero responsif."
          },
          {
            "id": "463f5663-a06d-48ac-a6c7-e3a110619f47",
            "time": "__TIME-5520__",
            "author": "__USER2__",
            "text": "Siap, saya buat tugasnya."
          },
          {
            "id": "d32deb9a-7425-45d8-a368-6918fc91471b",
            "time": "__TIME-5400__",
            "author": "__USER3__",
            "text": "Bagaimana progres uji kontras warna?"
          },
          {
            "id": "1bb6be1c-385f-42ea-a633-32fe28bd4892",
            "time": "__TIME-5280__",
            "author": "__USER4__",
            "text": "Draft sudah siap, mohon ditinjau."
          },
          {
            "id": "7cb5471a-df8f-4574-a193-6bd9f18143e7",
            "time": "__TIME-5160__",
            "author": "__USER0__",
            "text": "Tolong cek juga review metadata seo."
          },
          {
            "id": "578732a5-72a6-4cc9-a84d-f681c382a8a5",
            "time": "__TIME-5040__",
            "author": "__USER1__",
            "text": "Saya lanjutkan setelah review."
          },
          {
            "id": "ddd2ed2b-25ba-42c0-a7aa-a9afc07fa5f8",
            "time": "__TIME-4920__",
            "author": "__USER2__",
            "text": "Terima kasih, kita cek lagi besok."
          }
        ],
        "tasks": [
          {
            "id": "52729416-e5fc-40c9-acdb-50244d9ab730",
            "title": "Petakan alur halaman utama",
            "column": "7a625829-db68-4260-a371-52a87b9d0b06",
            "description": "Proyek Website Redesign. Petakan alur halaman utama. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Urgent",
            "label": "UX",
            "due": "__DAY0__",
            "assignees": [
              "__USER0__",
              "__USER1__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": false
              },
              {
                "text": "Kerjakan petakan alur halaman utama",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "4a0e1786-1a26-4b70-a8ea-924eab2c4667",
                "time": "__TIME-650__",
                "author": "__USER1__",
                "text": "Apakah hasil petakan alur halaman utama sudah sesuai brief?"
              },
              {
                "id": "9219eaf0-71de-4b6d-aab8-d582ea95eb3c",
                "time": "__TIME-300__",
                "author": "__USER0__",
                "text": "Kita bahas di awal sprint."
              }
            ],
            "history": [
              {
                "id": "6c32b6c1-1269-4228-a8e0-8e233297e72a",
                "time": "__TIME-7200__",
                "author": "__USER0__",
                "text": "Membuat tugas"
              }
            ],
            "files": []
          },
          {
            "id": "6112fc50-f6fd-4796-ab97-9484ccc93b9f",
            "title": "Susun naskah produk",
            "column": "7a625829-db68-4260-a371-52a87b9d0b06",
            "description": "Proyek Website Redesign. Susun naskah produk. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Tinggi",
            "label": "Content",
            "due": "__DAY3__",
            "assignees": [
              "__USER1__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": false
              },
              {
                "text": "Kerjakan susun naskah produk",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "89dd493b-da61-4bdc-acb8-cb9b2b3ed364",
                "time": "__TIME-651__",
                "author": "__USER1__",
                "text": "Apakah hasil susun naskah produk sudah sesuai brief?"
              },
              {
                "id": "457dbf8b-17e7-4df1-af95-9b25bbf014c4",
                "time": "__TIME-301__",
                "author": "__USER0__",
                "text": "Kita bahas di awal sprint."
              }
            ],
            "history": [
              {
                "id": "229c7b55-95c2-48b2-a572-b2ab7c37cb8e",
                "time": "__TIME-7201__",
                "author": "__USER0__",
                "text": "Membuat tugas"
              }
            ],
            "files": []
          },
          {
            "id": "e2887f40-d8a4-4166-a3c3-c7c714548996",
            "title": "Audit aksesibilitas",
            "column": "7a625829-db68-4260-a371-52a87b9d0b06",
            "description": "Proyek Website Redesign. Audit aksesibilitas. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Sedang",
            "label": "QA",
            "due": "",
            "assignees": [],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": false
              },
              {
                "text": "Kerjakan audit aksesibilitas",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "9fbafec6-16da-45b9-a560-2cb43b22b33f",
                "time": "__TIME-652__",
                "author": "__USER1__",
                "text": "Apakah hasil audit aksesibilitas sudah sesuai brief?"
              },
              {
                "id": "64625707-0476-40a0-a0ee-ac4f8f64c3ec",
                "time": "__TIME-302__",
                "author": "__USER0__",
                "text": "Kita bahas di awal sprint."
              }
            ],
            "history": [
              {
                "id": "07c1d81c-cbd7-4543-a8a9-895f87a8e2f2",
                "time": "__TIME-7202__",
                "author": "__USER0__",
                "text": "Membuat tugas"
              }
            ],
            "files": []
          },
          {
            "id": "09210a3c-3cb4-4328-a5c9-bd5d71644ed1",
            "title": "Desain hero responsif",
            "column": "a2d8fea8-b8e0-4a52-a2f8-e58abe01f078",
            "description": "Proyek Website Redesign. Desain hero responsif. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Rendah",
            "label": "Design",
            "due": "__DAY-2__",
            "assignees": [
              "__USER3__",
              "__USER4__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan desain hero responsif",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "698898fe-5321-4f40-a60e-e1432006696e",
                "time": "__TIME-653__",
                "author": "__USER1__",
                "text": "Apakah hasil desain hero responsif sudah sesuai brief?"
              },
              {
                "id": "a3e77d6d-cb02-401c-af00-a29786738420",
                "time": "__TIME-303__",
                "author": "__USER0__",
                "text": "Sedang dikerjakan, saya kabari lagi."
              }
            ],
            "history": [
              {
                "id": "193af735-e5e4-42ca-a0ea-f889bd5aafc7",
                "time": "__TIME-4900__",
                "author": "__USER0__",
                "text": "Membuat tugas"
              },
              {
                "id": "bb3fa0c9-9586-40fd-a312-565e6d3ed247",
                "time": "__TIME-1403__",
                "author": "__USER0__",
                "text": "Memindahkan ke In Progress"
              }
            ],
            "files": [
              {
                "name": "FlowSpace-ERD.png",
                "id": "f049e917-d9ed-46d6-acb1-d6dda983394d",
                "path": "2b15e3f2-1c36-48bf-ad93-848124b9c4a5/bb591869-e37b-495d-af41-ca3af9bce9ea"
              }
            ],
            "source": "6efa1077-ad55-4ab7-a4e9-eb0fa667a5e4",
            "cover": "purple"
          },
          {
            "id": "c8677567-cc0d-49be-abc3-79e33d390fb7",
            "title": "Integrasi form kontak",
            "column": "a2d8fea8-b8e0-4a52-a2f8-e58abe01f078",
            "description": "Proyek Website Redesign. Integrasi form kontak. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Urgent",
            "label": "Development",
            "due": "__DAY1__",
            "assignees": [
              "__USER4__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan integrasi form kontak",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "c5d5f833-a2cd-4e0e-a093-02eaec569edd",
                "time": "__TIME-654__",
                "author": "__USER1__",
                "text": "Apakah hasil integrasi form kontak sudah sesuai brief?"
              },
              {
                "id": "68d6028a-ab96-46d9-a015-f3a1ccc53e2d",
                "time": "__TIME-304__",
                "author": "__USER0__",
                "text": "Sedang dikerjakan, saya kabari lagi."
              }
            ],
            "history": [
              {
                "id": "bc08ee3a-8e92-44f2-a77b-7789322a836d",
                "time": "__TIME-7204__",
                "author": "__USER0__",
                "text": "Membuat tugas"
              },
              {
                "id": "de72c3e5-493a-404c-a795-3ec063f2f2da",
                "time": "__TIME-1404__",
                "author": "__USER0__",
                "text": "Memindahkan ke In Progress"
              }
            ],
            "files": []
          },
          {
            "id": "78c89d93-6c29-4413-a852-e7d101746866",
            "title": "Navigasi layar kecil",
            "column": "a2d8fea8-b8e0-4a52-a2f8-e58abe01f078",
            "description": "Proyek Website Redesign. Navigasi layar kecil. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Tinggi",
            "label": "Design",
            "due": "__DAY4__",
            "assignees": [
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan navigasi layar kecil",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "3d0aa569-75dd-425c-ab28-00fa199eb760",
                "time": "__TIME-655__",
                "author": "__USER1__",
                "text": "Apakah hasil navigasi layar kecil sudah sesuai brief?"
              },
              {
                "id": "cd3d62af-f24f-48c6-a210-97808b3f3f99",
                "time": "__TIME-305__",
                "author": "__USER0__",
                "text": "Sedang dikerjakan, saya kabari lagi."
              }
            ],
            "history": [
              {
                "id": "b7f93160-031c-4a9a-a60f-d44919fc4abd",
                "time": "__TIME-7205__",
                "author": "__USER0__",
                "text": "Membuat tugas"
              },
              {
                "id": "4ab62053-a4a7-4161-a9d0-16c7e60413f6",
                "time": "__TIME-1405__",
                "author": "__USER0__",
                "text": "Memindahkan ke In Progress"
              }
            ],
            "files": []
          },
          {
            "id": "0ce41f42-2c59-4b99-a8b8-70cf04e6a308",
            "title": "Uji kontras warna",
            "column": "012ca24a-ada4-4041-a853-2e8d14bdfacd",
            "description": "Proyek Website Redesign. Uji kontras warna. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Sedang",
            "label": "Research",
            "due": "__DAY0__",
            "assignees": [
              "__USER1__",
              "__USER2__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan uji kontras warna",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "6765fb0b-3dba-438c-a193-6ebda35bcefc",
                "time": "__TIME-656__",
                "author": "__USER1__",
                "text": "Apakah hasil uji kontras warna sudah sesuai brief?"
              },
              {
                "id": "079e7fc6-789d-4587-a3d0-160e1907c938",
                "time": "__TIME-306__",
                "author": "__USER0__",
                "text": "Menunggu pengecekan akhir."
              }
            ],
            "history": [
              {
                "id": "5bd33b59-548e-4297-abe5-40fb49e75f9b",
                "time": "__TIME-7206__",
                "author": "__USER0__",
                "text": "Membuat tugas"
              },
              {
                "id": "2bae2680-dfd6-4f82-a6a6-946f9cc7131f",
                "time": "__TIME-1406__",
                "author": "__USER0__",
                "text": "Memindahkan ke Review"
              }
            ],
            "files": []
          },
          {
            "id": "6fe5bd27-05dc-4670-a580-ab6791a2225b",
            "title": "Review metadata SEO",
            "column": "012ca24a-ada4-4041-a853-2e8d14bdfacd",
            "description": "Proyek Website Redesign. Review metadata SEO. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Rendah",
            "label": "Review",
            "due": "__DAY2__",
            "assignees": [
              "__USER2__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan review metadata seo",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "e766c880-83ef-4f5a-aa19-d561481a1aeb",
                "time": "__TIME-657__",
                "author": "__USER1__",
                "text": "Apakah hasil review metadata seo sudah sesuai brief?"
              },
              {
                "id": "0cbaa6cf-7d18-4e7d-a150-e9f627776c38",
                "time": "__TIME-307__",
                "author": "__USER0__",
                "text": "Menunggu pengecekan akhir."
              }
            ],
            "history": [
              {
                "id": "9732e321-e06f-49b3-ac64-8c2e9c3259df",
                "time": "__TIME-4900__",
                "author": "__USER0__",
                "text": "Membuat tugas"
              },
              {
                "id": "695af77d-a723-47f4-a9c6-d60681291e14",
                "time": "__TIME-1407__",
                "author": "__USER0__",
                "text": "Memindahkan ke Review"
              }
            ],
            "files": [],
            "source": "7cb5471a-df8f-4574-a193-6bd9f18143e7",
            "cover": "orange"
          },
          {
            "id": "705f37ef-ef5f-4138-a4fc-5e3ab230bd6e",
            "title": "Cek layout tablet",
            "column": "012ca24a-ada4-4041-a853-2e8d14bdfacd",
            "description": "Proyek Website Redesign. Cek layout tablet. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Urgent",
            "label": "QA",
            "due": "__DAY6__",
            "assignees": [
              "__USER3__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan cek layout tablet",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "6ab4c569-6ade-41a3-afc1-e54717a95b6f",
                "time": "__TIME-658__",
                "author": "__USER1__",
                "text": "Apakah hasil cek layout tablet sudah sesuai brief?"
              },
              {
                "id": "8ada808f-bf8a-41f2-a043-6fc9f192d644",
                "time": "__TIME-308__",
                "author": "__USER0__",
                "text": "Menunggu pengecekan akhir."
              }
            ],
            "history": [
              {
                "id": "e040791e-71cb-45eb-ad51-e610a4390c43",
                "time": "__TIME-7208__",
                "author": "__USER0__",
                "text": "Membuat tugas"
              },
              {
                "id": "c9f3280f-c94a-429d-a81f-9fc4e3f55a3b",
                "time": "__TIME-1408__",
                "author": "__USER0__",
                "text": "Memindahkan ke Review"
              }
            ],
            "files": []
          },
          {
            "id": "6e739aeb-1869-4589-ad19-eebad61f82fd",
            "title": "Riset kompetitor",
            "column": "a6fb26ac-cefa-4325-a430-2ad8864e4ab7",
            "description": "Proyek Website Redesign. Riset kompetitor. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Tinggi",
            "label": "Research",
            "due": "__DAY-1__",
            "assignees": [
              "__USER4__",
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan riset kompetitor",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": true
              }
            ],
            "comments": [
              {
                "id": "a6c86341-a334-422e-adcf-16940d36f721",
                "time": "__TIME-659__",
                "author": "__USER1__",
                "text": "Apakah hasil riset kompetitor sudah sesuai brief?"
              },
              {
                "id": "298985ae-50e7-49a8-a34b-6cc297f05de7",
                "time": "__TIME-309__",
                "author": "__USER0__",
                "text": "Sudah disetujui."
              }
            ],
            "history": [
              {
                "id": "d88733ab-5c50-4fd0-a227-bfb9eb33e766",
                "time": "__TIME-7209__",
                "author": "__USER0__",
                "text": "Membuat tugas"
              },
              {
                "id": "6510a0a2-58c8-4422-a778-8019404a6728",
                "time": "__TIME-1409__",
                "author": "__USER0__",
                "text": "Memindahkan ke Done"
              }
            ],
            "files": []
          },
          {
            "id": "ab696bee-6854-4d57-a43f-31ad783482ff",
            "title": "Buat wireframe awal",
            "column": "a6fb26ac-cefa-4325-a430-2ad8864e4ab7",
            "description": "Proyek Website Redesign. Buat wireframe awal. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Sedang",
            "label": "Planning",
            "due": "__DAY-4__",
            "assignees": [
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan buat wireframe awal",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": true
              }
            ],
            "comments": [
              {
                "id": "6049e9b9-9c6e-4e88-a9d2-93546cfc7308",
                "time": "__TIME-660__",
                "author": "__USER1__",
                "text": "Apakah hasil buat wireframe awal sudah sesuai brief?"
              },
              {
                "id": "52ab6a77-8a5e-445b-ab74-0273dd154a8f",
                "time": "__TIME-310__",
                "author": "__USER0__",
                "text": "Sudah disetujui."
              }
            ],
            "history": [
              {
                "id": "6b50a5bd-6c5e-420b-a93e-8ebae8d00183",
                "time": "__TIME-7210__",
                "author": "__USER0__",
                "text": "Membuat tugas"
              },
              {
                "id": "a422391e-1f4b-4480-a024-bcfa55312331",
                "time": "__TIME-1410__",
                "author": "__USER0__",
                "text": "Memindahkan ke Done"
              }
            ],
            "files": [],
            "cover": "green"
          },
          {
            "id": "a4ee4b54-a120-40f5-a385-876af7f0223f",
            "title": "Siapkan repositori",
            "column": "a6fb26ac-cefa-4325-a430-2ad8864e4ab7",
            "description": "Proyek Website Redesign. Siapkan repositori. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Rendah",
            "label": "Setup",
            "due": "__DAY-7__",
            "assignees": [
              "__USER1__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan siapkan repositori",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": true
              }
            ],
            "comments": [
              {
                "id": "e7b9e3d8-de00-4d5a-a46d-394516a242e5",
                "time": "__TIME-661__",
                "author": "__USER1__",
                "text": "Apakah hasil siapkan repositori sudah sesuai brief?"
              },
              {
                "id": "f8521faf-b38b-49b1-a13d-5d599022bc9c",
                "time": "__TIME-311__",
                "author": "__USER0__",
                "text": "Sudah disetujui."
              }
            ],
            "history": [
              {
                "id": "bba0e6fb-d4a3-458c-ac99-d37444580d52",
                "time": "__TIME-7211__",
                "author": "__USER0__",
                "text": "Membuat tugas"
              },
              {
                "id": "eaa75bf4-3595-4243-a7be-5ecb5c289a2b",
                "time": "__TIME-1411__",
                "author": "__USER0__",
                "text": "Memindahkan ke Done"
              }
            ],
            "files": []
          }
        ],
        "shares": {
          "__USER5__": [
            "09210a3c-3cb4-4328-a5c9-bd5d71644ed1",
            "6fe5bd27-05dc-4670-a580-ab6791a2225b"
          ]
        }
      },
      {
        "id": "8996759a-2eb6-48ee-ad68-5525768ed28b",
        "name": "Aplikasi Mobile",
        "roles": {
          "__USER2__": "manager",
          "__USER0__": "member",
          "__USER4__": "member"
        },
        "columns": [
          {
            "id": "f70c7169-1f79-4594-af7b-3c028d4b0f25",
            "name": "To Do",
            "done": false
          },
          {
            "id": "604a1647-e3fb-4ba8-ad8c-53a64ab3bbe2",
            "name": "In Progress",
            "done": false
          },
          {
            "id": "b5fff4ce-17c7-4b89-ae35-ef67a604247d",
            "name": "Review",
            "done": false
          },
          {
            "id": "2eac453c-5fe2-4607-a8bc-eccb3ecb1919",
            "name": "Done",
            "done": true
          }
        ],
        "messages": [
          {
            "id": "379286b4-f3ab-481c-a7a4-974383d5aa9c",
            "time": "__TIME-5760__",
            "author": "__USER2__",
            "text": "Selamat pagi, kita mulai sprint Aplikasi Mobile."
          },
          {
            "id": "dcc3b8fc-3581-456d-a904-65949df350e6",
            "time": "__TIME-5640__",
            "author": "__USER0__",
            "text": "Tolong prioritaskan bangun navigasi tab."
          },
          {
            "id": "780bf406-b487-4b25-a0c1-2b86b7ef4678",
            "time": "__TIME-5520__",
            "author": "__USER4__",
            "text": "Siap, saya buat tugasnya."
          },
          {
            "id": "9ec61df5-2cab-451c-aaed-436accf89771",
            "time": "__TIME-5400__",
            "author": "__USER2__",
            "text": "Bagaimana progres uji mode gelap?"
          },
          {
            "id": "a91580c2-8b01-41ba-aaf8-471843a61ec1",
            "time": "__TIME-5280__",
            "author": "__USER0__",
            "text": "Draft sudah siap, mohon ditinjau."
          },
          {
            "id": "4d38c1ed-5749-482a-aa16-dc570d3a1a91",
            "time": "__TIME-5160__",
            "author": "__USER4__",
            "text": "Tolong cek juga validasi input telepon."
          },
          {
            "id": "37cfaba8-27b2-468b-ac0f-9fbd2e0bcc6e",
            "time": "__TIME-5040__",
            "author": "__USER2__",
            "text": "Saya lanjutkan setelah review."
          },
          {
            "id": "51b74b2f-7615-4891-abeb-9e1a78d71628",
            "time": "__TIME-4920__",
            "author": "__USER0__",
            "text": "Terima kasih, kita cek lagi besok."
          }
        ],
        "tasks": [
          {
            "id": "eebaa093-7380-4dcd-afeb-ed872c7d3477",
            "title": "Petakan onboarding",
            "column": "f70c7169-1f79-4594-af7b-3c028d4b0f25",
            "description": "Proyek Aplikasi Mobile. Petakan onboarding. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Urgent",
            "label": "UX",
            "due": "__DAY0__",
            "assignees": [
              "__USER2__",
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": false
              },
              {
                "text": "Kerjakan petakan onboarding",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "230b5839-04b3-4385-ae68-94ec9f4a7cbd",
                "time": "__TIME-650__",
                "author": "__USER0__",
                "text": "Apakah hasil petakan onboarding sudah sesuai brief?"
              },
              {
                "id": "f848f8f0-b8c3-486b-a875-9164d0c03264",
                "time": "__TIME-300__",
                "author": "__USER2__",
                "text": "Kita bahas di awal sprint."
              }
            ],
            "history": [
              {
                "id": "b9500bb7-a910-44a4-ad3f-6e8b18e58e0f",
                "time": "__TIME-7200__",
                "author": "__USER2__",
                "text": "Membuat tugas"
              }
            ],
            "files": []
          },
          {
            "id": "1b9bd8f4-704a-420b-ac19-53d994d04713",
            "title": "Desain halaman profil",
            "column": "f70c7169-1f79-4594-af7b-3c028d4b0f25",
            "description": "Proyek Aplikasi Mobile. Desain halaman profil. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Tinggi",
            "label": "Content",
            "due": "__DAY3__",
            "assignees": [
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": false
              },
              {
                "text": "Kerjakan desain halaman profil",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "6582ef5b-2903-4f4c-a385-26367d78f0cb",
                "time": "__TIME-651__",
                "author": "__USER0__",
                "text": "Apakah hasil desain halaman profil sudah sesuai brief?"
              },
              {
                "id": "6a2ff9ef-99e7-4dc4-a993-7f0b7f357000",
                "time": "__TIME-301__",
                "author": "__USER2__",
                "text": "Kita bahas di awal sprint."
              }
            ],
            "history": [
              {
                "id": "b64f039d-cbbf-43af-a97d-760a0334e46b",
                "time": "__TIME-7201__",
                "author": "__USER2__",
                "text": "Membuat tugas"
              }
            ],
            "files": []
          },
          {
            "id": "bd6b5843-4dd4-40a1-aa4f-b69ce9cee045",
            "title": "Tulis pesan error",
            "column": "f70c7169-1f79-4594-af7b-3c028d4b0f25",
            "description": "Proyek Aplikasi Mobile. Tulis pesan error. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Sedang",
            "label": "QA",
            "due": "",
            "assignees": [],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": false
              },
              {
                "text": "Kerjakan tulis pesan error",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "e0062c56-4c56-49db-a97e-dda4ed0e34ed",
                "time": "__TIME-652__",
                "author": "__USER0__",
                "text": "Apakah hasil tulis pesan error sudah sesuai brief?"
              },
              {
                "id": "8066007a-e6a3-4e37-a8ce-ca45948dc67e",
                "time": "__TIME-302__",
                "author": "__USER2__",
                "text": "Kita bahas di awal sprint."
              }
            ],
            "history": [
              {
                "id": "152f046d-3d1f-4607-a65a-993320144a75",
                "time": "__TIME-7202__",
                "author": "__USER2__",
                "text": "Membuat tugas"
              }
            ],
            "files": []
          },
          {
            "id": "4439e294-d48a-4281-a0d4-872142426c33",
            "title": "Bangun navigasi tab",
            "column": "604a1647-e3fb-4ba8-ad8c-53a64ab3bbe2",
            "description": "Proyek Aplikasi Mobile. Bangun navigasi tab. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Rendah",
            "label": "Design",
            "due": "__DAY-2__",
            "assignees": [
              "__USER2__",
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan bangun navigasi tab",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "4264b33c-fcf6-4496-a338-1a45480b369c",
                "time": "__TIME-653__",
                "author": "__USER0__",
                "text": "Apakah hasil bangun navigasi tab sudah sesuai brief?"
              },
              {
                "id": "47ca056a-5a1f-4fe3-a18f-c4d45a2b6cba",
                "time": "__TIME-303__",
                "author": "__USER2__",
                "text": "Sedang dikerjakan, saya kabari lagi."
              }
            ],
            "history": [
              {
                "id": "fe293bf6-29d8-4561-a3e5-ef349cd40a12",
                "time": "__TIME-4900__",
                "author": "__USER2__",
                "text": "Membuat tugas"
              },
              {
                "id": "ae01a15e-af83-459c-ae6b-93eb479c7c9a",
                "time": "__TIME-1403__",
                "author": "__USER2__",
                "text": "Memindahkan ke In Progress"
              }
            ],
            "files": [],
            "source": "dcc3b8fc-3581-456d-a904-65949df350e6",
            "cover": "purple"
          },
          {
            "id": "74d86374-ab77-4448-a6e1-a293c44affc1",
            "title": "Sinkronkan preferensi",
            "column": "604a1647-e3fb-4ba8-ad8c-53a64ab3bbe2",
            "description": "Proyek Aplikasi Mobile. Sinkronkan preferensi. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Urgent",
            "label": "Development",
            "due": "__DAY1__",
            "assignees": [
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan sinkronkan preferensi",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "a469c0df-b342-4424-a318-0be57ff10a9b",
                "time": "__TIME-654__",
                "author": "__USER0__",
                "text": "Apakah hasil sinkronkan preferensi sudah sesuai brief?"
              },
              {
                "id": "11397947-3bd8-418c-a7e3-8c819cd87e0f",
                "time": "__TIME-304__",
                "author": "__USER2__",
                "text": "Sedang dikerjakan, saya kabari lagi."
              }
            ],
            "history": [
              {
                "id": "7702c08e-d8e4-4ea7-a88a-03f6252d6f23",
                "time": "__TIME-7204__",
                "author": "__USER2__",
                "text": "Membuat tugas"
              },
              {
                "id": "b7d0c39a-a6d2-4a62-a935-2fb217bf1977",
                "time": "__TIME-1404__",
                "author": "__USER2__",
                "text": "Memindahkan ke In Progress"
              }
            ],
            "files": []
          },
          {
            "id": "55109bc0-df82-4eb3-a1fe-e43c1413563f",
            "title": "Form edit profil",
            "column": "604a1647-e3fb-4ba8-ad8c-53a64ab3bbe2",
            "description": "Proyek Aplikasi Mobile. Form edit profil. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Tinggi",
            "label": "Design",
            "due": "__DAY4__",
            "assignees": [
              "__USER4__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan form edit profil",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "53c279c7-4930-4153-a3f3-a4c6efdec206",
                "time": "__TIME-655__",
                "author": "__USER0__",
                "text": "Apakah hasil form edit profil sudah sesuai brief?"
              },
              {
                "id": "2e6254e3-f2f4-40a9-a04d-af18a6aa8481",
                "time": "__TIME-305__",
                "author": "__USER2__",
                "text": "Sedang dikerjakan, saya kabari lagi."
              }
            ],
            "history": [
              {
                "id": "fd6c4d98-3f6a-42a3-aa35-b0e22c8124d8",
                "time": "__TIME-7205__",
                "author": "__USER2__",
                "text": "Membuat tugas"
              },
              {
                "id": "917f99c4-5430-45d1-a8cd-ba0170321d09",
                "time": "__TIME-1405__",
                "author": "__USER2__",
                "text": "Memindahkan ke In Progress"
              }
            ],
            "files": []
          },
          {
            "id": "3416478a-f514-4c3a-a275-a6d6eeb130d5",
            "title": "Uji mode gelap",
            "column": "b5fff4ce-17c7-4b89-ae35-ef67a604247d",
            "description": "Proyek Aplikasi Mobile. Uji mode gelap. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Sedang",
            "label": "Research",
            "due": "__DAY0__",
            "assignees": [
              "__USER2__",
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan uji mode gelap",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "b4339195-f291-4c98-a486-5f3d31de9dc3",
                "time": "__TIME-656__",
                "author": "__USER0__",
                "text": "Apakah hasil uji mode gelap sudah sesuai brief?"
              },
              {
                "id": "211d9f5a-a7b3-44d8-a1c7-c7853e3ca04c",
                "time": "__TIME-306__",
                "author": "__USER2__",
                "text": "Menunggu pengecekan akhir."
              }
            ],
            "history": [
              {
                "id": "590d4260-ecb1-4c19-aecd-8b4cdb65db0b",
                "time": "__TIME-7206__",
                "author": "__USER2__",
                "text": "Membuat tugas"
              },
              {
                "id": "60142755-41b7-4b65-a70d-5ec2e8d189f1",
                "time": "__TIME-1406__",
                "author": "__USER2__",
                "text": "Memindahkan ke Review"
              }
            ],
            "files": []
          },
          {
            "id": "4292a9b3-d6b6-4181-a757-fdc6b8623dac",
            "title": "Validasi input telepon",
            "column": "b5fff4ce-17c7-4b89-ae35-ef67a604247d",
            "description": "Proyek Aplikasi Mobile. Validasi input telepon. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Rendah",
            "label": "Review",
            "due": "__DAY2__",
            "assignees": [
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan validasi input telepon",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "0c6fd7c8-5c4d-4198-a390-f4bdc02538bd",
                "time": "__TIME-657__",
                "author": "__USER0__",
                "text": "Apakah hasil validasi input telepon sudah sesuai brief?"
              },
              {
                "id": "bb7fdb88-0bc7-4657-af7d-e0e65cabe96f",
                "time": "__TIME-307__",
                "author": "__USER2__",
                "text": "Menunggu pengecekan akhir."
              }
            ],
            "history": [
              {
                "id": "ffc387cc-3e35-4e0e-a0d7-07946a3ccd1f",
                "time": "__TIME-4900__",
                "author": "__USER2__",
                "text": "Membuat tugas"
              },
              {
                "id": "d8c26931-4e1e-422b-a453-d9ca81b14672",
                "time": "__TIME-1407__",
                "author": "__USER2__",
                "text": "Memindahkan ke Review"
              }
            ],
            "files": [],
            "source": "4d38c1ed-5749-482a-aa16-dc570d3a1a91",
            "cover": "orange"
          },
          {
            "id": "b5e772b0-3e0e-4bb4-ac52-80633cefebb0",
            "title": "Cek alur keluar",
            "column": "b5fff4ce-17c7-4b89-ae35-ef67a604247d",
            "description": "Proyek Aplikasi Mobile. Cek alur keluar. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Urgent",
            "label": "QA",
            "due": "__DAY6__",
            "assignees": [
              "__USER4__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan cek alur keluar",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "2c39a0af-6f3c-40ee-ab03-7a2692a38d80",
                "time": "__TIME-658__",
                "author": "__USER0__",
                "text": "Apakah hasil cek alur keluar sudah sesuai brief?"
              },
              {
                "id": "d38aa28d-a5a3-48fb-ad64-9d3f48fe8e85",
                "time": "__TIME-308__",
                "author": "__USER2__",
                "text": "Menunggu pengecekan akhir."
              }
            ],
            "history": [
              {
                "id": "3694f5f7-e93c-4cfe-ad8a-6db74cdc9961",
                "time": "__TIME-7208__",
                "author": "__USER2__",
                "text": "Membuat tugas"
              },
              {
                "id": "a8f18812-f43f-4142-a08f-b57ed69b9e3a",
                "time": "__TIME-1408__",
                "author": "__USER2__",
                "text": "Memindahkan ke Review"
              }
            ],
            "files": []
          },
          {
            "id": "82115a78-148e-4ea4-a16f-49c68473567f",
            "title": "Inventaris ikon",
            "column": "2eac453c-5fe2-4607-a8bc-eccb3ecb1919",
            "description": "Proyek Aplikasi Mobile. Inventaris ikon. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Tinggi",
            "label": "Research",
            "due": "__DAY-1__",
            "assignees": [
              "__USER2__",
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan inventaris ikon",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": true
              }
            ],
            "comments": [
              {
                "id": "4cb1bda2-2952-4732-afb8-7237c531f8f8",
                "time": "__TIME-659__",
                "author": "__USER0__",
                "text": "Apakah hasil inventaris ikon sudah sesuai brief?"
              },
              {
                "id": "b4db7893-7d4f-4fb3-ab7b-f716a088a71e",
                "time": "__TIME-309__",
                "author": "__USER2__",
                "text": "Sudah disetujui."
              }
            ],
            "history": [
              {
                "id": "9601d063-0ecf-4f6a-ae39-dcc814deb0f7",
                "time": "__TIME-7209__",
                "author": "__USER2__",
                "text": "Membuat tugas"
              },
              {
                "id": "31f90768-ebb2-4cd7-ac3f-14ff44c000af",
                "time": "__TIME-1409__",
                "author": "__USER2__",
                "text": "Memindahkan ke Done"
              }
            ],
            "files": []
          },
          {
            "id": "f3baa39b-b855-442d-a164-4627a0b72e48",
            "title": "Tentukan grid",
            "column": "2eac453c-5fe2-4607-a8bc-eccb3ecb1919",
            "description": "Proyek Aplikasi Mobile. Tentukan grid. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Sedang",
            "label": "Planning",
            "due": "__DAY-4__",
            "assignees": [
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan tentukan grid",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": true
              }
            ],
            "comments": [
              {
                "id": "f723431d-6e05-4412-a607-d5dc076a3f07",
                "time": "__TIME-660__",
                "author": "__USER0__",
                "text": "Apakah hasil tentukan grid sudah sesuai brief?"
              },
              {
                "id": "59df9cd3-5f93-442a-ae81-c7e10aee72e4",
                "time": "__TIME-310__",
                "author": "__USER2__",
                "text": "Sudah disetujui."
              }
            ],
            "history": [
              {
                "id": "8f3e7b05-c61d-4dec-a7fc-fee049a2db4d",
                "time": "__TIME-7210__",
                "author": "__USER2__",
                "text": "Membuat tugas"
              },
              {
                "id": "1cc38904-9986-4b4d-ad79-15d5b6fdb733",
                "time": "__TIME-1410__",
                "author": "__USER2__",
                "text": "Memindahkan ke Done"
              }
            ],
            "files": [],
            "cover": "green"
          },
          {
            "id": "05491bd6-c2a6-4e1b-aa63-e5fb5ab333fc",
            "title": "Prototipe navigasi",
            "column": "2eac453c-5fe2-4607-a8bc-eccb3ecb1919",
            "description": "Proyek Aplikasi Mobile. Prototipe navigasi. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Rendah",
            "label": "Setup",
            "due": "__DAY-7__",
            "assignees": [
              "__USER4__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan prototipe navigasi",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": true
              }
            ],
            "comments": [
              {
                "id": "56f2cfbf-2deb-417e-a130-8c9b7f86ef63",
                "time": "__TIME-661__",
                "author": "__USER0__",
                "text": "Apakah hasil prototipe navigasi sudah sesuai brief?"
              },
              {
                "id": "374a322c-561d-46dc-a362-b232b2ea6171",
                "time": "__TIME-311__",
                "author": "__USER2__",
                "text": "Sudah disetujui."
              }
            ],
            "history": [
              {
                "id": "8b0b411b-8f94-4b5d-a082-5d98b71c3fdf",
                "time": "__TIME-7211__",
                "author": "__USER2__",
                "text": "Membuat tugas"
              },
              {
                "id": "31573129-2917-4f4e-ac27-1bd8fe031980",
                "time": "__TIME-1411__",
                "author": "__USER2__",
                "text": "Memindahkan ke Done"
              }
            ],
            "files": []
          }
        ],
        "shares": {}
      },
      {
        "id": "64954b1d-bd9d-4582-a6bf-0dede67034e2",
        "name": "Kampanye Peluncuran",
        "roles": {
          "__USER1__": "manager",
          "__USER0__": "member",
          "__USER3__": "member"
        },
        "columns": [
          {
            "id": "76c80408-740e-4af7-af6d-9e933e522e65",
            "name": "To Do",
            "done": false
          },
          {
            "id": "a5bcdd74-6347-47ce-ad0a-319a77eac473",
            "name": "In Progress",
            "done": false
          },
          {
            "id": "6f216326-16c3-47c3-adb5-17c814d31bea",
            "name": "Review",
            "done": false
          },
          {
            "id": "ca2f3a76-b919-4174-a547-2a0fea6538a3",
            "name": "Done",
            "done": true
          }
        ],
        "messages": [
          {
            "id": "232ee65a-d4f6-4a0e-a761-099d8ddba952",
            "time": "__TIME-5760__",
            "author": "__USER1__",
            "text": "Selamat pagi, kita mulai sprint Kampanye Peluncuran."
          },
          {
            "id": "b29262d6-b085-4be3-afe0-45cd1d02a5f0",
            "time": "__TIME-5640__",
            "author": "__USER0__",
            "text": "Tolong prioritaskan produksi video teaser."
          },
          {
            "id": "b220ad8d-613b-4e2f-a8a2-6bdb87a32a02",
            "time": "__TIME-5520__",
            "author": "__USER3__",
            "text": "Siap, saya buat tugasnya."
          },
          {
            "id": "92ce18f4-5f57-4d41-acee-87fdafe5570b",
            "time": "__TIME-5400__",
            "author": "__USER1__",
            "text": "Bagaimana progres review warna cetak?"
          },
          {
            "id": "08e0e731-88a1-4b83-a9b5-f47448e62579",
            "time": "__TIME-5280__",
            "author": "__USER0__",
            "text": "Draft sudah siap, mohon ditinjau."
          },
          {
            "id": "8e0df5d6-155f-496d-a543-c88c6a196e15",
            "time": "__TIME-5160__",
            "author": "__USER3__",
            "text": "Tolong cek juga cek jadwal publikasi."
          },
          {
            "id": "c8ba682c-7c2f-43ef-aae7-138fb5611f79",
            "time": "__TIME-5040__",
            "author": "__USER1__",
            "text": "Saya lanjutkan setelah review."
          },
          {
            "id": "d11d744b-009d-4538-ac80-bef8d8b52093",
            "time": "__TIME-4920__",
            "author": "__USER0__",
            "text": "Terima kasih, kita cek lagi besok."
          }
        ],
        "tasks": [
          {
            "id": "7939e91d-eeb2-4ebe-a037-92aee3833074",
            "title": "Susun kalender editorial",
            "column": "76c80408-740e-4af7-af6d-9e933e522e65",
            "description": "Proyek Kampanye Peluncuran. Susun kalender editorial. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Urgent",
            "label": "UX",
            "due": "__DAY0__",
            "assignees": [
              "__USER1__",
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": false
              },
              {
                "text": "Kerjakan susun kalender editorial",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "9ca80e6a-6b4e-4059-a121-ee3215d3ca5c",
                "time": "__TIME-650__",
                "author": "__USER0__",
                "text": "Apakah hasil susun kalender editorial sudah sesuai brief?"
              },
              {
                "id": "02bd569b-c13a-4f6f-aebe-2be103798aa7",
                "time": "__TIME-300__",
                "author": "__USER1__",
                "text": "Kita bahas di awal sprint."
              }
            ],
            "history": [
              {
                "id": "17baa074-7e92-433c-ab5a-d0713fe0bc2a",
                "time": "__TIME-7200__",
                "author": "__USER1__",
                "text": "Membuat tugas"
              }
            ],
            "files": []
          },
          {
            "id": "bd956bf6-d98f-497f-a19d-695747d8c567",
            "title": "Brief kreator",
            "column": "76c80408-740e-4af7-af6d-9e933e522e65",
            "description": "Proyek Kampanye Peluncuran. Brief kreator. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Tinggi",
            "label": "Content",
            "due": "__DAY3__",
            "assignees": [
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": false
              },
              {
                "text": "Kerjakan brief kreator",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "872e398d-f863-4274-ab8d-07c624cfb553",
                "time": "__TIME-651__",
                "author": "__USER0__",
                "text": "Apakah hasil brief kreator sudah sesuai brief?"
              },
              {
                "id": "e9eb9645-31c3-4067-a032-14209e54212b",
                "time": "__TIME-301__",
                "author": "__USER1__",
                "text": "Kita bahas di awal sprint."
              }
            ],
            "history": [
              {
                "id": "e47b1f25-5c13-4957-ac3f-e7f8f8914b94",
                "time": "__TIME-7201__",
                "author": "__USER1__",
                "text": "Membuat tugas"
              }
            ],
            "files": []
          },
          {
            "id": "8d2281b1-5d6b-4817-a750-bce7bedf4382",
            "title": "Tentukan daftar media",
            "column": "76c80408-740e-4af7-af6d-9e933e522e65",
            "description": "Proyek Kampanye Peluncuran. Tentukan daftar media. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Sedang",
            "label": "QA",
            "due": "",
            "assignees": [],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": false
              },
              {
                "text": "Kerjakan tentukan daftar media",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "82840746-67f0-4052-a4d8-e3b31e0ed3b9",
                "time": "__TIME-652__",
                "author": "__USER0__",
                "text": "Apakah hasil tentukan daftar media sudah sesuai brief?"
              },
              {
                "id": "76dc56cc-2a82-4727-a9bb-588ce91c9ee3",
                "time": "__TIME-302__",
                "author": "__USER1__",
                "text": "Kita bahas di awal sprint."
              }
            ],
            "history": [
              {
                "id": "dd19de26-98aa-4cb4-ad15-c8a34e70aa27",
                "time": "__TIME-7202__",
                "author": "__USER1__",
                "text": "Membuat tugas"
              }
            ],
            "files": []
          },
          {
            "id": "70cfc532-51b5-4042-ac08-f0eb6911aeb3",
            "title": "Produksi video teaser",
            "column": "a5bcdd74-6347-47ce-ad0a-319a77eac473",
            "description": "Proyek Kampanye Peluncuran. Produksi video teaser. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Rendah",
            "label": "Design",
            "due": "__DAY-2__",
            "assignees": [
              "__USER1__",
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan produksi video teaser",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "33fb0fd9-2eba-44b1-a310-47eca6d98ca9",
                "time": "__TIME-653__",
                "author": "__USER0__",
                "text": "Apakah hasil produksi video teaser sudah sesuai brief?"
              },
              {
                "id": "6c035339-b3a8-4259-afb3-4fc23a194d85",
                "time": "__TIME-303__",
                "author": "__USER1__",
                "text": "Sedang dikerjakan, saya kabari lagi."
              }
            ],
            "history": [
              {
                "id": "029c1901-47c6-47b9-a404-e9b2676d1c62",
                "time": "__TIME-4900__",
                "author": "__USER1__",
                "text": "Membuat tugas"
              },
              {
                "id": "e9af9b91-818c-4181-ac05-681a11bcdda2",
                "time": "__TIME-1403__",
                "author": "__USER1__",
                "text": "Memindahkan ke In Progress"
              }
            ],
            "files": [],
            "source": "b29262d6-b085-4be3-afe0-45cd1d02a5f0",
            "cover": "purple"
          },
          {
            "id": "065c993b-b2dc-484b-aa23-a95df6a75b69",
            "title": "Tulis caption Instagram",
            "column": "a5bcdd74-6347-47ce-ad0a-319a77eac473",
            "description": "Proyek Kampanye Peluncuran. Tulis caption Instagram. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Urgent",
            "label": "Development",
            "due": "__DAY1__",
            "assignees": [
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan tulis caption instagram",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "1a6b8b94-5f9d-4259-abca-397bada7814d",
                "time": "__TIME-654__",
                "author": "__USER0__",
                "text": "Apakah hasil tulis caption instagram sudah sesuai brief?"
              },
              {
                "id": "72f343d1-48c7-4fc5-a4a3-8a64ac5cc944",
                "time": "__TIME-304__",
                "author": "__USER1__",
                "text": "Sedang dikerjakan, saya kabari lagi."
              }
            ],
            "history": [
              {
                "id": "7da3c190-f715-48c9-a94e-aaeb4d3182ce",
                "time": "__TIME-7204__",
                "author": "__USER1__",
                "text": "Membuat tugas"
              },
              {
                "id": "d6f27b50-eade-4dc7-a1ef-800b3d86d560",
                "time": "__TIME-1404__",
                "author": "__USER1__",
                "text": "Memindahkan ke In Progress"
              }
            ],
            "files": []
          },
          {
            "id": "74a5b01c-b122-498f-a164-9c45faf11bee",
            "title": "Buat banner promosi",
            "column": "a5bcdd74-6347-47ce-ad0a-319a77eac473",
            "description": "Proyek Kampanye Peluncuran. Buat banner promosi. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Tinggi",
            "label": "Design",
            "due": "__DAY4__",
            "assignees": [
              "__USER3__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan buat banner promosi",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "29652ca7-86b7-47d7-a161-d30241a7b8d6",
                "time": "__TIME-655__",
                "author": "__USER0__",
                "text": "Apakah hasil buat banner promosi sudah sesuai brief?"
              },
              {
                "id": "ae862fab-5c60-42d1-a853-e6dab89101d2",
                "time": "__TIME-305__",
                "author": "__USER1__",
                "text": "Sedang dikerjakan, saya kabari lagi."
              }
            ],
            "history": [
              {
                "id": "b8494a11-6cb1-47cb-aa39-7b8d96e234df",
                "time": "__TIME-7205__",
                "author": "__USER1__",
                "text": "Membuat tugas"
              },
              {
                "id": "06ac536d-96e6-4a0d-a07e-d40b1b8d3657",
                "time": "__TIME-1405__",
                "author": "__USER1__",
                "text": "Memindahkan ke In Progress"
              }
            ],
            "files": []
          },
          {
            "id": "e7073821-99d8-4496-a050-256b608ad56b",
            "title": "Review warna cetak",
            "column": "6f216326-16c3-47c3-adb5-17c814d31bea",
            "description": "Proyek Kampanye Peluncuran. Review warna cetak. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Sedang",
            "label": "Research",
            "due": "__DAY0__",
            "assignees": [
              "__USER1__",
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan review warna cetak",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "09c2f10f-344d-4c03-a1c7-8e8e1f4c939c",
                "time": "__TIME-656__",
                "author": "__USER0__",
                "text": "Apakah hasil review warna cetak sudah sesuai brief?"
              },
              {
                "id": "6c2939a5-f8e9-44f0-aca0-078e5a76cfa8",
                "time": "__TIME-306__",
                "author": "__USER1__",
                "text": "Menunggu pengecekan akhir."
              }
            ],
            "history": [
              {
                "id": "b6336468-d2c3-456d-a773-02daf0bd2e6a",
                "time": "__TIME-7206__",
                "author": "__USER1__",
                "text": "Membuat tugas"
              },
              {
                "id": "675b45e3-4c09-40f9-a4fa-985181e76250",
                "time": "__TIME-1406__",
                "author": "__USER1__",
                "text": "Memindahkan ke Review"
              }
            ],
            "files": []
          },
          {
            "id": "38027f76-ab57-4171-a4b3-75f138a6144d",
            "title": "Cek jadwal publikasi",
            "column": "6f216326-16c3-47c3-adb5-17c814d31bea",
            "description": "Proyek Kampanye Peluncuran. Cek jadwal publikasi. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Rendah",
            "label": "Review",
            "due": "__DAY2__",
            "assignees": [
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan cek jadwal publikasi",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "e21fc62e-b534-41fb-a847-77bc9b4c65cc",
                "time": "__TIME-657__",
                "author": "__USER0__",
                "text": "Apakah hasil cek jadwal publikasi sudah sesuai brief?"
              },
              {
                "id": "eb328e00-153f-46eb-a5e1-1927a7935a08",
                "time": "__TIME-307__",
                "author": "__USER1__",
                "text": "Menunggu pengecekan akhir."
              }
            ],
            "history": [
              {
                "id": "7727508c-4af2-4c78-a770-15fee79ac562",
                "time": "__TIME-4900__",
                "author": "__USER1__",
                "text": "Membuat tugas"
              },
              {
                "id": "68509307-d971-4f06-a568-b6348c9f5a85",
                "time": "__TIME-1407__",
                "author": "__USER1__",
                "text": "Memindahkan ke Review"
              }
            ],
            "files": [],
            "source": "8e0df5d6-155f-496d-a543-c88c6a196e15",
            "cover": "orange"
          },
          {
            "id": "25563634-682c-48bd-a7b6-d2e9889f76cb",
            "title": "Periksa link kampanye",
            "column": "6f216326-16c3-47c3-adb5-17c814d31bea",
            "description": "Proyek Kampanye Peluncuran. Periksa link kampanye. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Urgent",
            "label": "QA",
            "due": "__DAY6__",
            "assignees": [
              "__USER3__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan periksa link kampanye",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "3314b502-1b69-4b16-ad53-dd808efe60f6",
                "time": "__TIME-658__",
                "author": "__USER0__",
                "text": "Apakah hasil periksa link kampanye sudah sesuai brief?"
              },
              {
                "id": "30313177-d098-4737-a6a2-456e720b52e9",
                "time": "__TIME-308__",
                "author": "__USER1__",
                "text": "Menunggu pengecekan akhir."
              }
            ],
            "history": [
              {
                "id": "700270cc-9b04-4d0a-ab14-2d2132ff9779",
                "time": "__TIME-7208__",
                "author": "__USER1__",
                "text": "Membuat tugas"
              },
              {
                "id": "fbe7db08-fe84-4ebe-acf9-0294893cef3a",
                "time": "__TIME-1408__",
                "author": "__USER1__",
                "text": "Memindahkan ke Review"
              }
            ],
            "files": []
          },
          {
            "id": "abdfb8a9-ac48-4599-a0f4-a5b8484dcefd",
            "title": "Tentukan audiens",
            "column": "ca2f3a76-b919-4174-a547-2a0fea6538a3",
            "description": "Proyek Kampanye Peluncuran. Tentukan audiens. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Tinggi",
            "label": "Research",
            "due": "__DAY-1__",
            "assignees": [
              "__USER1__",
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan tentukan audiens",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": true
              }
            ],
            "comments": [
              {
                "id": "4aa4d588-b27f-425f-a257-7427280caf6e",
                "time": "__TIME-659__",
                "author": "__USER0__",
                "text": "Apakah hasil tentukan audiens sudah sesuai brief?"
              },
              {
                "id": "bb18ca76-b874-4c32-a6cd-1ef08dc9e3dc",
                "time": "__TIME-309__",
                "author": "__USER1__",
                "text": "Sudah disetujui."
              }
            ],
            "history": [
              {
                "id": "4456e540-6bb9-4e69-adc0-644409cd60e0",
                "time": "__TIME-7209__",
                "author": "__USER1__",
                "text": "Membuat tugas"
              },
              {
                "id": "4216dbfa-d947-40e5-aeee-cadd2f7aee06",
                "time": "__TIME-1409__",
                "author": "__USER1__",
                "text": "Memindahkan ke Done"
              }
            ],
            "files": []
          },
          {
            "id": "d662ba56-ed30-4206-af80-5a943785e8f2",
            "title": "Sepakati tema",
            "column": "ca2f3a76-b919-4174-a547-2a0fea6538a3",
            "description": "Proyek Kampanye Peluncuran. Sepakati tema. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Sedang",
            "label": "Planning",
            "due": "__DAY-4__",
            "assignees": [
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan sepakati tema",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": true
              }
            ],
            "comments": [
              {
                "id": "a7caf8bf-c6ff-49b4-a0c4-7a75f88360ae",
                "time": "__TIME-660__",
                "author": "__USER0__",
                "text": "Apakah hasil sepakati tema sudah sesuai brief?"
              },
              {
                "id": "ce487968-065c-4fd5-a08f-a6f82b8e1385",
                "time": "__TIME-310__",
                "author": "__USER1__",
                "text": "Sudah disetujui."
              }
            ],
            "history": [
              {
                "id": "b51c4b4e-1a96-4a1e-a4fb-0fee7c4f6734",
                "time": "__TIME-7210__",
                "author": "__USER1__",
                "text": "Membuat tugas"
              },
              {
                "id": "e57e0a20-f1d3-45e3-a2d6-485d09f475a3",
                "time": "__TIME-1410__",
                "author": "__USER1__",
                "text": "Memindahkan ke Done"
              }
            ],
            "files": [],
            "cover": "green"
          },
          {
            "id": "62857f2a-5d8c-4cde-ad7f-35895d5ed0f7",
            "title": "Siapkan folder aset",
            "column": "ca2f3a76-b919-4174-a547-2a0fea6538a3",
            "description": "Proyek Kampanye Peluncuran. Siapkan folder aset. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Rendah",
            "label": "Setup",
            "due": "__DAY-7__",
            "assignees": [
              "__USER3__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan siapkan folder aset",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": true
              }
            ],
            "comments": [
              {
                "id": "9812012c-c714-43a9-a09c-b18eef60a2d1",
                "time": "__TIME-661__",
                "author": "__USER0__",
                "text": "Apakah hasil siapkan folder aset sudah sesuai brief?"
              },
              {
                "id": "ec816925-f3bd-491b-aadb-57b289cc2653",
                "time": "__TIME-311__",
                "author": "__USER1__",
                "text": "Sudah disetujui."
              }
            ],
            "history": [
              {
                "id": "2e553c1a-70e5-4af7-a816-a7980a0192c7",
                "time": "__TIME-7211__",
                "author": "__USER1__",
                "text": "Membuat tugas"
              },
              {
                "id": "16983576-adbc-46b8-adc0-d9506fcaaf02",
                "time": "__TIME-1411__",
                "author": "__USER1__",
                "text": "Memindahkan ke Done"
              }
            ],
            "files": []
          }
        ],
        "shares": {}
      }
    ]
  },
  {
    "id": "920bf3f3-ad6d-40c1-a789-36e859782151",
    "version": 0,
    "name": "Mitra Timur · Seed",
    "members": {
      "__USER6__": {
        "id": "__USER6__",
        "name": "Gilang Bima",
        "role": "owner"
      },
      "__USER0__": {
        "id": "__USER0__",
        "name": "Alya Putri",
        "role": "member"
      },
      "__USER4__": {
        "id": "__USER4__",
        "name": "Eka Sari",
        "role": "member"
      }
    },
    "owner": "__USER6__",
    "alerts": [
      {
        "user": "__USER6__",
        "project": "936b5b54-8189-4ea4-ab8f-c2ae15c1a541",
        "task": "c0970d98-2fc1-430d-a348-e093cd25aa46",
        "id": "d179611c-8084-4573-a54e-002b258dd60b",
        "read": false
      },
      {
        "user": "__USER0__",
        "project": "936b5b54-8189-4ea4-ab8f-c2ae15c1a541",
        "task": "c0970d98-2fc1-430d-a348-e093cd25aa46",
        "id": "30ce0485-b9e2-4ad8-a81a-010c187085ee",
        "read": false
      },
      {
        "user": "__USER0__",
        "project": "936b5b54-8189-4ea4-ab8f-c2ae15c1a541",
        "task": "480a720f-a831-43a1-abf6-e9057800849d",
        "id": "f5605784-f619-4a28-a934-31b57dff56f1",
        "read": false
      },
      {
        "user": "__USER6__",
        "project": "936b5b54-8189-4ea4-ab8f-c2ae15c1a541",
        "task": "b16884c0-6e1c-4131-a3b4-73683f406894",
        "id": "adc66d12-262c-489c-ab85-654bf49e363c",
        "read": false
      },
      {
        "user": "__USER0__",
        "project": "936b5b54-8189-4ea4-ab8f-c2ae15c1a541",
        "task": "b16884c0-6e1c-4131-a3b4-73683f406894",
        "id": "6e9b63be-80a9-41bf-ae51-541222aba92d",
        "read": false
      },
      {
        "user": "__USER0__",
        "project": "936b5b54-8189-4ea4-ab8f-c2ae15c1a541",
        "task": "920d9ce5-b501-4ee9-a5e7-762aa4193f15",
        "id": "c5753826-81a5-4c1e-a0d5-633bcc6442fb",
        "read": false
      },
      {
        "user": "__USER4__",
        "project": "936b5b54-8189-4ea4-ab8f-c2ae15c1a541",
        "task": "08e9e171-8b2f-48ca-a2b4-11302b7ea100",
        "id": "75fb37f1-26a9-47ed-a898-c8f61262b3ce",
        "read": false
      },
      {
        "user": "__USER6__",
        "project": "936b5b54-8189-4ea4-ab8f-c2ae15c1a541",
        "task": "46c4d60e-5fed-4a55-aba2-d2ef983f0b5e",
        "id": "c7f1b731-de25-4a09-a302-13e17171d2e4",
        "read": true
      },
      {
        "user": "__USER0__",
        "project": "936b5b54-8189-4ea4-ab8f-c2ae15c1a541",
        "task": "46c4d60e-5fed-4a55-aba2-d2ef983f0b5e",
        "id": "31ac15b9-0d3c-41b8-a4a1-f444e153eb08",
        "read": true
      },
      {
        "user": "__USER0__",
        "project": "936b5b54-8189-4ea4-ab8f-c2ae15c1a541",
        "task": "f2f776ee-cb74-4a4b-a9f0-f50d8d259d15",
        "id": "42a7fb8b-ad77-477f-aa26-fc4aef6409ae",
        "read": true
      },
      {
        "user": "__USER4__",
        "project": "936b5b54-8189-4ea4-ab8f-c2ae15c1a541",
        "task": "58b03ae1-7547-498b-a066-69835a41b3b3",
        "id": "f7c576ee-90aa-4750-a9e8-6929be38a04a",
        "read": true
      },
      {
        "user": "__USER6__",
        "project": "936b5b54-8189-4ea4-ab8f-c2ae15c1a541",
        "task": "0f0b985d-30b2-4916-a49c-4980efcf08cf",
        "id": "95950d73-7863-4034-ae88-6916063ca53f",
        "read": true
      },
      {
        "user": "__USER0__",
        "project": "936b5b54-8189-4ea4-ab8f-c2ae15c1a541",
        "task": "0f0b985d-30b2-4916-a49c-4980efcf08cf",
        "id": "72439ed3-af5c-4777-ae80-b686f538ce39",
        "read": true
      },
      {
        "user": "__USER0__",
        "project": "936b5b54-8189-4ea4-ab8f-c2ae15c1a541",
        "task": "67b2c116-0077-4822-afd6-a860a9fc8bbe",
        "id": "bbfc1e18-f4d2-4dec-a887-0bc34ff45f12",
        "read": true
      },
      {
        "user": "__USER4__",
        "project": "936b5b54-8189-4ea4-ab8f-c2ae15c1a541",
        "task": "468cc68d-032e-4b8a-a47c-391c3d3fb5ba",
        "id": "3aad4a19-21b9-4be6-a9da-172ad89a3072",
        "read": true
      },
      {
        "user": "__USER6__",
        "project": "b1ea6859-5891-44c1-a956-70289170ece1",
        "task": "13f87cdc-3ba2-40bb-a461-7f710df8ed63",
        "id": "ee18850e-40b1-4ac6-a894-276f17d6111d",
        "read": false
      },
      {
        "user": "__USER4__",
        "project": "b1ea6859-5891-44c1-a956-70289170ece1",
        "task": "13f87cdc-3ba2-40bb-a461-7f710df8ed63",
        "id": "a9ede984-5079-4ef3-a3ca-4260c70fba02",
        "read": false
      },
      {
        "user": "__USER4__",
        "project": "b1ea6859-5891-44c1-a956-70289170ece1",
        "task": "cbfb0859-def9-4897-a2cf-5711498cc192",
        "id": "2c05b3a1-3b49-45ca-a729-c73c7e314ef6",
        "read": false
      },
      {
        "user": "__USER4__",
        "project": "b1ea6859-5891-44c1-a956-70289170ece1",
        "task": "f4acddb1-f4b6-4592-abdc-cc1408daf5b6",
        "id": "64836713-9844-4443-abeb-f014eab1fa39",
        "read": false
      },
      {
        "user": "__USER6__",
        "project": "b1ea6859-5891-44c1-a956-70289170ece1",
        "task": "f4acddb1-f4b6-4592-abdc-cc1408daf5b6",
        "id": "ed43267f-e9f5-4a22-a8a6-93d5fe366bd8",
        "read": false
      },
      {
        "user": "__USER6__",
        "project": "b1ea6859-5891-44c1-a956-70289170ece1",
        "task": "871f53df-1687-4512-afc7-3c17de607755",
        "id": "9a3b3f43-304c-4e97-ac22-e012ec99f4ea",
        "read": false
      },
      {
        "user": "__USER4__",
        "project": "b1ea6859-5891-44c1-a956-70289170ece1",
        "task": "b5f58ec7-0a03-4553-a2de-87863034eb88",
        "id": "c94c585a-ec43-43f2-a4de-a26ab56b05ae",
        "read": false
      },
      {
        "user": "__USER6__",
        "project": "b1ea6859-5891-44c1-a956-70289170ece1",
        "task": "6001f28b-b489-4e47-a990-a0a27818a13a",
        "id": "0aa3ba12-d314-4046-a82b-bd7bf814ded4",
        "read": true
      },
      {
        "user": "__USER4__",
        "project": "b1ea6859-5891-44c1-a956-70289170ece1",
        "task": "6001f28b-b489-4e47-a990-a0a27818a13a",
        "id": "a656b48c-429f-4ec7-a58d-e1f13b2e63a2",
        "read": true
      },
      {
        "user": "__USER4__",
        "project": "b1ea6859-5891-44c1-a956-70289170ece1",
        "task": "a379456e-11e8-46b6-a8e3-336b5198db81",
        "id": "cbf4ce38-a882-466c-a18b-aabb2ad34637",
        "read": true
      },
      {
        "user": "__USER6__",
        "project": "b1ea6859-5891-44c1-a956-70289170ece1",
        "task": "08df60d4-7f70-4592-aa06-80611a67eb71",
        "id": "41c4e74a-48f3-4f86-a5c5-5797fc3f4e00",
        "read": true
      },
      {
        "user": "__USER4__",
        "project": "b1ea6859-5891-44c1-a956-70289170ece1",
        "task": "fca9c610-000d-4994-a158-4ba7aeea344e",
        "id": "efc4bc6d-d230-42a7-a111-2b24a92fda02",
        "read": true
      },
      {
        "user": "__USER6__",
        "project": "b1ea6859-5891-44c1-a956-70289170ece1",
        "task": "fca9c610-000d-4994-a158-4ba7aeea344e",
        "id": "7cb0d6f3-736e-4ce9-a5eb-0019f5d64009",
        "read": true
      },
      {
        "user": "__USER6__",
        "project": "b1ea6859-5891-44c1-a956-70289170ece1",
        "task": "4cb4a4b1-e36b-4756-a0d7-720ca8239dad",
        "id": "35961d3d-67cb-4f53-ac10-4065a6b4e141",
        "read": true
      },
      {
        "user": "__USER4__",
        "project": "b1ea6859-5891-44c1-a956-70289170ece1",
        "task": "59cc8824-ca41-4ea1-a4e7-c158fca9f405",
        "id": "6863e110-e1e1-4a55-a67b-3a25f8cebbb7",
        "read": true
      }
    ],
    "requests": [],
    "invites": [],
    "projects": [
      {
        "id": "936b5b54-8189-4ea4-ab8f-c2ae15c1a541",
        "name": "Portal Mitra",
        "roles": {
          "__USER6__": "manager",
          "__USER0__": "member",
          "__USER4__": "member"
        },
        "columns": [
          {
            "id": "f82d8dd4-96bd-48ed-af19-70a7bc75b262",
            "name": "To Do",
            "done": false
          },
          {
            "id": "9897aadf-147b-48bc-ad2b-73f82e5aa6d7",
            "name": "In Progress",
            "done": false
          },
          {
            "id": "56e550db-c589-4802-aa19-935a582be023",
            "name": "Review",
            "done": false
          },
          {
            "id": "65d07d11-5370-4b3c-a1af-6fba58713306",
            "name": "Done",
            "done": true
          }
        ],
        "messages": [
          {
            "id": "cd491b3a-a7ca-4eed-a28c-931c3f305486",
            "time": "__TIME-5760__",
            "author": "__USER6__",
            "text": "Selamat pagi, kita mulai sprint Portal Mitra."
          },
          {
            "id": "3df3fe9d-1d2a-4ac8-a3dc-d7e981a1f0b9",
            "time": "__TIME-5640__",
            "author": "__USER0__",
            "text": "Tolong prioritaskan bangun formulir registrasi."
          },
          {
            "id": "e978cb98-5a5b-4459-a3d9-d84123fcd630",
            "time": "__TIME-5520__",
            "author": "__USER4__",
            "text": "Siap, saya buat tugasnya."
          },
          {
            "id": "f8c691fa-a7f9-4f01-a536-6b3f18109a03",
            "time": "__TIME-5400__",
            "author": "__USER6__",
            "text": "Bagaimana progres uji ekspor csv?"
          },
          {
            "id": "0bdc1852-fe1c-44ba-ab47-5e76535e196e",
            "time": "__TIME-5280__",
            "author": "__USER0__",
            "text": "Draft sudah siap, mohon ditinjau."
          },
          {
            "id": "0c611a35-a7d2-4dae-ab79-949a9eef1fee",
            "time": "__TIME-5160__",
            "author": "__USER4__",
            "text": "Tolong cek juga review tabel transaksi."
          },
          {
            "id": "9265f75f-beba-49b8-ad34-162234e0dd38",
            "time": "__TIME-5040__",
            "author": "__USER6__",
            "text": "Saya lanjutkan setelah review."
          },
          {
            "id": "05aee5c9-89b8-4a98-ad18-66af708f3887",
            "time": "__TIME-4920__",
            "author": "__USER0__",
            "text": "Terima kasih, kita cek lagi besok."
          }
        ],
        "tasks": [
          {
            "id": "c0970d98-2fc1-430d-a348-e093cd25aa46",
            "title": "Petakan hak akses",
            "column": "f82d8dd4-96bd-48ed-af19-70a7bc75b262",
            "description": "Proyek Portal Mitra. Petakan hak akses. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Urgent",
            "label": "UX",
            "due": "__DAY0__",
            "assignees": [
              "__USER6__",
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": false
              },
              {
                "text": "Kerjakan petakan hak akses",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "6261ed0e-6173-44c4-a453-abc1870d67ba",
                "time": "__TIME-650__",
                "author": "__USER0__",
                "text": "Apakah hasil petakan hak akses sudah sesuai brief?"
              },
              {
                "id": "5e0efd4f-60c2-49cd-aa1c-7b130c02187d",
                "time": "__TIME-300__",
                "author": "__USER6__",
                "text": "Kita bahas di awal sprint."
              }
            ],
            "history": [
              {
                "id": "634bb2c7-3651-48cf-a708-d09ca4224068",
                "time": "__TIME-7200__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              }
            ],
            "files": []
          },
          {
            "id": "480a720f-a831-43a1-abf6-e9057800849d",
            "title": "Buat daftar vendor",
            "column": "f82d8dd4-96bd-48ed-af19-70a7bc75b262",
            "description": "Proyek Portal Mitra. Buat daftar vendor. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Tinggi",
            "label": "Content",
            "due": "__DAY3__",
            "assignees": [
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": false
              },
              {
                "text": "Kerjakan buat daftar vendor",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "3fbd42e6-a868-40a5-ab09-7260247b2721",
                "time": "__TIME-651__",
                "author": "__USER0__",
                "text": "Apakah hasil buat daftar vendor sudah sesuai brief?"
              },
              {
                "id": "673be434-d6bd-4e96-a692-c8987cc1fc96",
                "time": "__TIME-301__",
                "author": "__USER6__",
                "text": "Kita bahas di awal sprint."
              }
            ],
            "history": [
              {
                "id": "bee9e27d-0e21-4181-a93b-5d88e30cf1a8",
                "time": "__TIME-7201__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              }
            ],
            "files": []
          },
          {
            "id": "f8d28f35-ec1d-43e6-a267-0949fc6d9c49",
            "title": "Susun panduan login",
            "column": "f82d8dd4-96bd-48ed-af19-70a7bc75b262",
            "description": "Proyek Portal Mitra. Susun panduan login. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Sedang",
            "label": "QA",
            "due": "",
            "assignees": [],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": false
              },
              {
                "text": "Kerjakan susun panduan login",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "3832255f-e203-4065-ab9c-b4df9d7c87eb",
                "time": "__TIME-652__",
                "author": "__USER0__",
                "text": "Apakah hasil susun panduan login sudah sesuai brief?"
              },
              {
                "id": "7d2b76f8-e40b-4038-ae7a-c276289213ff",
                "time": "__TIME-302__",
                "author": "__USER6__",
                "text": "Kita bahas di awal sprint."
              }
            ],
            "history": [
              {
                "id": "cf021e82-5f82-4dba-a298-533d4b439633",
                "time": "__TIME-7202__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              }
            ],
            "files": []
          },
          {
            "id": "b16884c0-6e1c-4131-a3b4-73683f406894",
            "title": "Bangun formulir registrasi",
            "column": "9897aadf-147b-48bc-ad2b-73f82e5aa6d7",
            "description": "Proyek Portal Mitra. Bangun formulir registrasi. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Rendah",
            "label": "Design",
            "due": "__DAY-2__",
            "assignees": [
              "__USER6__",
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan bangun formulir registrasi",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "fd0ebd02-5e5a-4dd9-a37c-1f6d4e79fdcc",
                "time": "__TIME-653__",
                "author": "__USER0__",
                "text": "Apakah hasil bangun formulir registrasi sudah sesuai brief?"
              },
              {
                "id": "39bf98b7-fd11-4b63-a523-573cf64bd931",
                "time": "__TIME-303__",
                "author": "__USER6__",
                "text": "Sedang dikerjakan, saya kabari lagi."
              }
            ],
            "history": [
              {
                "id": "73d11d67-f971-4939-a5ce-748fd89ccb2b",
                "time": "__TIME-4900__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "b7070566-d600-4dff-a910-f51e6b260164",
                "time": "__TIME-1403__",
                "author": "__USER6__",
                "text": "Memindahkan ke In Progress"
              }
            ],
            "files": [],
            "source": "3df3fe9d-1d2a-4ac8-a3dc-d7e981a1f0b9",
            "cover": "purple"
          },
          {
            "id": "920d9ce5-b501-4ee9-a5e7-762aa4193f15",
            "title": "Integrasi data mitra",
            "column": "9897aadf-147b-48bc-ad2b-73f82e5aa6d7",
            "description": "Proyek Portal Mitra. Integrasi data mitra. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Urgent",
            "label": "Development",
            "due": "__DAY1__",
            "assignees": [
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan integrasi data mitra",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "84a8e66c-9043-4478-a6f8-8bdbb473a00b",
                "time": "__TIME-654__",
                "author": "__USER0__",
                "text": "Apakah hasil integrasi data mitra sudah sesuai brief?"
              },
              {
                "id": "51d7012c-1850-446d-a133-bd12a3c247f4",
                "time": "__TIME-304__",
                "author": "__USER6__",
                "text": "Sedang dikerjakan, saya kabari lagi."
              }
            ],
            "history": [
              {
                "id": "6b6983bb-21bd-442e-a1de-6725323a6b5d",
                "time": "__TIME-7204__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "bef583c7-ab17-441c-a5d3-fe4cac90bbe9",
                "time": "__TIME-1404__",
                "author": "__USER6__",
                "text": "Memindahkan ke In Progress"
              }
            ],
            "files": []
          },
          {
            "id": "08e9e171-8b2f-48ca-a2b4-11302b7ea100",
            "title": "Desain halaman laporan",
            "column": "9897aadf-147b-48bc-ad2b-73f82e5aa6d7",
            "description": "Proyek Portal Mitra. Desain halaman laporan. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Tinggi",
            "label": "Design",
            "due": "__DAY4__",
            "assignees": [
              "__USER4__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan desain halaman laporan",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "1e9f2632-bfae-4e6b-a099-ca2d343a2f24",
                "time": "__TIME-655__",
                "author": "__USER0__",
                "text": "Apakah hasil desain halaman laporan sudah sesuai brief?"
              },
              {
                "id": "c45dfda1-b0f9-4735-a9da-9e2430a34eef",
                "time": "__TIME-305__",
                "author": "__USER6__",
                "text": "Sedang dikerjakan, saya kabari lagi."
              }
            ],
            "history": [
              {
                "id": "3446e160-1537-4c62-a046-784f763131be",
                "time": "__TIME-7205__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "5441667c-dbfd-4ee6-a11c-ffa0292f6083",
                "time": "__TIME-1405__",
                "author": "__USER6__",
                "text": "Memindahkan ke In Progress"
              }
            ],
            "files": []
          },
          {
            "id": "46c4d60e-5fed-4a55-aba2-d2ef983f0b5e",
            "title": "Uji ekspor CSV",
            "column": "56e550db-c589-4802-aa19-935a582be023",
            "description": "Proyek Portal Mitra. Uji ekspor CSV. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Sedang",
            "label": "Research",
            "due": "__DAY0__",
            "assignees": [
              "__USER6__",
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan uji ekspor csv",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "32c9453e-b10b-4eec-a8dd-3c76a40beed0",
                "time": "__TIME-656__",
                "author": "__USER0__",
                "text": "Apakah hasil uji ekspor csv sudah sesuai brief?"
              },
              {
                "id": "e99e55ff-2bdf-459a-a590-95d0af1c0170",
                "time": "__TIME-306__",
                "author": "__USER6__",
                "text": "Menunggu pengecekan akhir."
              }
            ],
            "history": [
              {
                "id": "751cf321-3eeb-4b5d-a5df-47dcb52a4cef",
                "time": "__TIME-7206__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "37bff8a9-e945-4d5d-a39b-bede3974f675",
                "time": "__TIME-1406__",
                "author": "__USER6__",
                "text": "Memindahkan ke Review"
              }
            ],
            "files": []
          },
          {
            "id": "f2f776ee-cb74-4a4b-a9f0-f50d8d259d15",
            "title": "Review tabel transaksi",
            "column": "56e550db-c589-4802-aa19-935a582be023",
            "description": "Proyek Portal Mitra. Review tabel transaksi. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Rendah",
            "label": "Review",
            "due": "__DAY2__",
            "assignees": [
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan review tabel transaksi",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "c568a479-6bee-45ed-a398-2a7bd0da47d8",
                "time": "__TIME-657__",
                "author": "__USER0__",
                "text": "Apakah hasil review tabel transaksi sudah sesuai brief?"
              },
              {
                "id": "67801052-abe2-4968-a699-8e2526989e73",
                "time": "__TIME-307__",
                "author": "__USER6__",
                "text": "Menunggu pengecekan akhir."
              }
            ],
            "history": [
              {
                "id": "d158b0b1-28ed-4f1e-a689-9c4dc7076175",
                "time": "__TIME-4900__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "6c01a008-0cbf-429c-a98f-5212c1b90565",
                "time": "__TIME-1407__",
                "author": "__USER6__",
                "text": "Memindahkan ke Review"
              }
            ],
            "files": [],
            "source": "0c611a35-a7d2-4dae-ab79-949a9eef1fee",
            "cover": "orange"
          },
          {
            "id": "58b03ae1-7547-498b-a066-69835a41b3b3",
            "title": "Cek logo mitra",
            "column": "56e550db-c589-4802-aa19-935a582be023",
            "description": "Proyek Portal Mitra. Cek logo mitra. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Urgent",
            "label": "QA",
            "due": "__DAY6__",
            "assignees": [
              "__USER4__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan cek logo mitra",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "a791110c-10e4-4585-a1d8-3ee95cb49a9f",
                "time": "__TIME-658__",
                "author": "__USER0__",
                "text": "Apakah hasil cek logo mitra sudah sesuai brief?"
              },
              {
                "id": "7c642cd9-1a4e-4bf1-a72a-86331bd73084",
                "time": "__TIME-308__",
                "author": "__USER6__",
                "text": "Menunggu pengecekan akhir."
              }
            ],
            "history": [
              {
                "id": "4f5bb0e6-9a87-49d8-a160-5ecf1c217d71",
                "time": "__TIME-7208__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "cc621436-944e-4cce-ab04-60e6c0ae1f4d",
                "time": "__TIME-1408__",
                "author": "__USER6__",
                "text": "Memindahkan ke Review"
              }
            ],
            "files": []
          },
          {
            "id": "0f0b985d-30b2-4916-a49c-4980efcf08cf",
            "title": "Sepakati ruang lingkup",
            "column": "65d07d11-5370-4b3c-a1af-6fba58713306",
            "description": "Proyek Portal Mitra. Sepakati ruang lingkup. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Tinggi",
            "label": "Research",
            "due": "__DAY-1__",
            "assignees": [
              "__USER6__",
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan sepakati ruang lingkup",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": true
              }
            ],
            "comments": [
              {
                "id": "b213ea69-ab32-4855-aaa6-eb7c497f2528",
                "time": "__TIME-659__",
                "author": "__USER0__",
                "text": "Apakah hasil sepakati ruang lingkup sudah sesuai brief?"
              },
              {
                "id": "865b17e4-d61e-4776-abf1-0162d88535a9",
                "time": "__TIME-309__",
                "author": "__USER6__",
                "text": "Sudah disetujui."
              }
            ],
            "history": [
              {
                "id": "44594d87-f5c1-4ef4-a1b1-10c0d2eae92d",
                "time": "__TIME-7209__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "d5fc902c-4158-47b5-afe7-0ca0ff074f50",
                "time": "__TIME-1409__",
                "author": "__USER6__",
                "text": "Memindahkan ke Done"
              }
            ],
            "files": []
          },
          {
            "id": "67b2c116-0077-4822-afd6-a860a9fc8bbe",
            "title": "Siapkan dataset",
            "column": "65d07d11-5370-4b3c-a1af-6fba58713306",
            "description": "Proyek Portal Mitra. Siapkan dataset. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Sedang",
            "label": "Planning",
            "due": "__DAY-4__",
            "assignees": [
              "__USER0__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan siapkan dataset",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": true
              }
            ],
            "comments": [
              {
                "id": "148e6ee7-536c-46c3-aeb2-c80e539a168d",
                "time": "__TIME-660__",
                "author": "__USER0__",
                "text": "Apakah hasil siapkan dataset sudah sesuai brief?"
              },
              {
                "id": "55782ce8-1527-4bca-a6d1-c9b394228167",
                "time": "__TIME-310__",
                "author": "__USER6__",
                "text": "Sudah disetujui."
              }
            ],
            "history": [
              {
                "id": "22394da1-838a-473d-ae1c-bba42fbac7b7",
                "time": "__TIME-7210__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "b92f003e-cfc4-4768-a1fd-3532cde1683b",
                "time": "__TIME-1410__",
                "author": "__USER6__",
                "text": "Memindahkan ke Done"
              }
            ],
            "files": [],
            "cover": "green"
          },
          {
            "id": "468cc68d-032e-4b8a-a47c-391c3d3fb5ba",
            "title": "Buat diagram alur",
            "column": "65d07d11-5370-4b3c-a1af-6fba58713306",
            "description": "Proyek Portal Mitra. Buat diagram alur. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Rendah",
            "label": "Setup",
            "due": "__DAY-7__",
            "assignees": [
              "__USER4__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan buat diagram alur",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": true
              }
            ],
            "comments": [
              {
                "id": "7af3696a-c9a7-45d2-a58c-a41dc1277526",
                "time": "__TIME-661__",
                "author": "__USER0__",
                "text": "Apakah hasil buat diagram alur sudah sesuai brief?"
              },
              {
                "id": "a7527fac-1e7c-44ee-aa77-c19c9c8c51e3",
                "time": "__TIME-311__",
                "author": "__USER6__",
                "text": "Sudah disetujui."
              }
            ],
            "history": [
              {
                "id": "1b11a0e6-a41a-4b16-a1b9-efd4fd45508c",
                "time": "__TIME-7211__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "47aef733-5529-48a3-a56c-95a5bb64309a",
                "time": "__TIME-1411__",
                "author": "__USER6__",
                "text": "Memindahkan ke Done"
              }
            ],
            "files": []
          }
        ],
        "shares": {}
      },
      {
        "id": "b1ea6859-5891-44c1-a956-70289170ece1",
        "name": "Operasional Internal",
        "roles": {
          "__USER6__": "manager",
          "__USER4__": "member"
        },
        "columns": [
          {
            "id": "c2bbdfd4-6167-4c3d-a875-a62e4cd37ba4",
            "name": "To Do",
            "done": false
          },
          {
            "id": "ed09fb81-3612-46dd-a33c-4c5c015f9c90",
            "name": "In Progress",
            "done": false
          },
          {
            "id": "b3e5e4c0-deb9-417b-a6b0-086355ea259c",
            "name": "Review",
            "done": false
          },
          {
            "id": "c64d0c18-4baf-484c-a6db-5c4fb241b60b",
            "name": "Done",
            "done": true
          }
        ],
        "messages": [
          {
            "id": "76e07a3e-49e3-4d60-a9a4-799b4ed8fab1",
            "time": "__TIME-5760__",
            "author": "__USER6__",
            "text": "Selamat pagi, kita mulai sprint Operasional Internal."
          },
          {
            "id": "afc21776-e2e7-4408-a7d2-ce0eeff20d3c",
            "time": "__TIME-5640__",
            "author": "__USER4__",
            "text": "Tolong prioritaskan buat panduan cuti."
          },
          {
            "id": "6450d46e-d155-4d20-a40b-e7a4db4020c2",
            "time": "__TIME-5520__",
            "author": "__USER6__",
            "text": "Siap, saya buat tugasnya."
          },
          {
            "id": "c3a16f59-83ae-46ee-ad60-435fa26d6c88",
            "time": "__TIME-5400__",
            "author": "__USER4__",
            "text": "Bagaimana progres review sop?"
          },
          {
            "id": "94043752-d637-4369-a24e-8e6aec526481",
            "time": "__TIME-5280__",
            "author": "__USER6__",
            "text": "Draft sudah siap, mohon ditinjau."
          },
          {
            "id": "c0867650-2243-4b68-a8a4-054e0c253d7e",
            "time": "__TIME-5160__",
            "author": "__USER4__",
            "text": "Tolong cek juga cek absensi pelatihan."
          },
          {
            "id": "179351bd-a8d7-4182-a69b-7d0efa23b89c",
            "time": "__TIME-5040__",
            "author": "__USER6__",
            "text": "Saya lanjutkan setelah review."
          },
          {
            "id": "c1f1f636-53c8-466e-abf1-3c7759890676",
            "time": "__TIME-4920__",
            "author": "__USER4__",
            "text": "Terima kasih, kita cek lagi besok."
          }
        ],
        "tasks": [
          {
            "id": "13f87cdc-3ba2-40bb-a461-7f710df8ed63",
            "title": "Data kebutuhan tim",
            "column": "c2bbdfd4-6167-4c3d-a875-a62e4cd37ba4",
            "description": "Proyek Operasional Internal. Data kebutuhan tim. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Urgent",
            "label": "UX",
            "due": "__DAY0__",
            "assignees": [
              "__USER6__",
              "__USER4__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": false
              },
              {
                "text": "Kerjakan data kebutuhan tim",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "d6a41874-8e88-45c4-a07b-2bbcf6b17bc8",
                "time": "__TIME-650__",
                "author": "__USER4__",
                "text": "Apakah hasil data kebutuhan tim sudah sesuai brief?"
              },
              {
                "id": "d7160caa-22bc-4eed-a978-e8137f61b9ae",
                "time": "__TIME-300__",
                "author": "__USER6__",
                "text": "Kita bahas di awal sprint."
              }
            ],
            "history": [
              {
                "id": "071961ac-0e67-473d-a2ef-6bc7c004bde2",
                "time": "__TIME-7200__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              }
            ],
            "files": []
          },
          {
            "id": "cbfb0859-def9-4897-a2cf-5711498cc192",
            "title": "Tulis SOP onboarding",
            "column": "c2bbdfd4-6167-4c3d-a875-a62e4cd37ba4",
            "description": "Proyek Operasional Internal. Tulis SOP onboarding. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Tinggi",
            "label": "Content",
            "due": "__DAY3__",
            "assignees": [
              "__USER4__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": false
              },
              {
                "text": "Kerjakan tulis sop onboarding",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "78040754-c735-4e6f-a2e5-cfd278d4b6da",
                "time": "__TIME-651__",
                "author": "__USER4__",
                "text": "Apakah hasil tulis sop onboarding sudah sesuai brief?"
              },
              {
                "id": "6ff7a692-9269-4413-af18-f9b4ab057a51",
                "time": "__TIME-301__",
                "author": "__USER6__",
                "text": "Kita bahas di awal sprint."
              }
            ],
            "history": [
              {
                "id": "9c5db6c5-e942-4f93-a877-5ea4aca43def",
                "time": "__TIME-7201__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              }
            ],
            "files": []
          },
          {
            "id": "174051d1-ec1e-4ec6-a0eb-72656a2e8320",
            "title": "Jadwalkan pelatihan",
            "column": "c2bbdfd4-6167-4c3d-a875-a62e4cd37ba4",
            "description": "Proyek Operasional Internal. Jadwalkan pelatihan. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Sedang",
            "label": "QA",
            "due": "",
            "assignees": [],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": false
              },
              {
                "text": "Kerjakan jadwalkan pelatihan",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "ec19d591-49b5-48c8-a819-92813bd8ac74",
                "time": "__TIME-652__",
                "author": "__USER4__",
                "text": "Apakah hasil jadwalkan pelatihan sudah sesuai brief?"
              },
              {
                "id": "23b5333d-d465-4723-a0b2-479b2d1cdd45",
                "time": "__TIME-302__",
                "author": "__USER6__",
                "text": "Kita bahas di awal sprint."
              }
            ],
            "history": [
              {
                "id": "c00af672-d28e-417c-ab6b-42cab4cd6470",
                "time": "__TIME-7202__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              }
            ],
            "files": []
          },
          {
            "id": "f4acddb1-f4b6-4592-abdc-cc1408daf5b6",
            "title": "Buat panduan cuti",
            "column": "ed09fb81-3612-46dd-a33c-4c5c015f9c90",
            "description": "Proyek Operasional Internal. Buat panduan cuti. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Rendah",
            "label": "Design",
            "due": "__DAY-2__",
            "assignees": [
              "__USER4__",
              "__USER6__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan buat panduan cuti",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "6997b05c-0d82-4388-a21d-6a44cb4c52be",
                "time": "__TIME-653__",
                "author": "__USER4__",
                "text": "Apakah hasil buat panduan cuti sudah sesuai brief?"
              },
              {
                "id": "22b834fe-6ce5-4081-a301-8508e659669f",
                "time": "__TIME-303__",
                "author": "__USER6__",
                "text": "Sedang dikerjakan, saya kabari lagi."
              }
            ],
            "history": [
              {
                "id": "28bb7360-c0b3-42ba-ab6f-c23d8202e26b",
                "time": "__TIME-4900__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "6647eddf-72d0-45c1-a7fa-445a1e86d4e5",
                "time": "__TIME-1403__",
                "author": "__USER6__",
                "text": "Memindahkan ke In Progress"
              }
            ],
            "files": [],
            "source": "afc21776-e2e7-4408-a7d2-ce0eeff20d3c",
            "cover": "purple"
          },
          {
            "id": "871f53df-1687-4512-afc7-3c17de607755",
            "title": "Perbarui daftar aset",
            "column": "ed09fb81-3612-46dd-a33c-4c5c015f9c90",
            "description": "Proyek Operasional Internal. Perbarui daftar aset. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Urgent",
            "label": "Development",
            "due": "__DAY1__",
            "assignees": [
              "__USER6__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan perbarui daftar aset",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "8aca760b-b31a-4a5e-a8e1-6112051c023f",
                "time": "__TIME-654__",
                "author": "__USER4__",
                "text": "Apakah hasil perbarui daftar aset sudah sesuai brief?"
              },
              {
                "id": "a6e30318-fb5e-4996-a16a-0efbb87a0ab2",
                "time": "__TIME-304__",
                "author": "__USER6__",
                "text": "Sedang dikerjakan, saya kabari lagi."
              }
            ],
            "history": [
              {
                "id": "8e8dfdcd-6aa3-4bb5-a72a-4b7859d550b0",
                "time": "__TIME-7204__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "92a3ee88-d13b-4fde-a8b6-335c79c66c1f",
                "time": "__TIME-1404__",
                "author": "__USER6__",
                "text": "Memindahkan ke In Progress"
              }
            ],
            "files": []
          },
          {
            "id": "b5f58ec7-0a03-4553-a2de-87863034eb88",
            "title": "Konfigurasi ruang rapat",
            "column": "ed09fb81-3612-46dd-a33c-4c5c015f9c90",
            "description": "Proyek Operasional Internal. Konfigurasi ruang rapat. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Tinggi",
            "label": "Design",
            "due": "__DAY4__",
            "assignees": [
              "__USER4__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan konfigurasi ruang rapat",
                "done": false
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "5b74fb4e-4d11-47a3-a7e5-502ac6793455",
                "time": "__TIME-655__",
                "author": "__USER4__",
                "text": "Apakah hasil konfigurasi ruang rapat sudah sesuai brief?"
              },
              {
                "id": "4b5b7b7a-2a89-4ccf-ad6f-315b59810f5c",
                "time": "__TIME-305__",
                "author": "__USER6__",
                "text": "Sedang dikerjakan, saya kabari lagi."
              }
            ],
            "history": [
              {
                "id": "92e2ce9a-1405-4120-a79e-dc1772e4e94d",
                "time": "__TIME-7205__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "6f51474d-2488-4379-a536-37e643a493ff",
                "time": "__TIME-1405__",
                "author": "__USER6__",
                "text": "Memindahkan ke In Progress"
              }
            ],
            "files": []
          },
          {
            "id": "6001f28b-b489-4e47-a990-a0a27818a13a",
            "title": "Review SOP",
            "column": "b3e5e4c0-deb9-417b-a6b0-086355ea259c",
            "description": "Proyek Operasional Internal. Review SOP. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Sedang",
            "label": "Research",
            "due": "__DAY0__",
            "assignees": [
              "__USER6__",
              "__USER4__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan review sop",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "069b1bb5-b501-4558-ac43-86ab7aa9d480",
                "time": "__TIME-656__",
                "author": "__USER4__",
                "text": "Apakah hasil review sop sudah sesuai brief?"
              },
              {
                "id": "fc0dc81e-799c-4db0-ab6c-f0b1dcab5d97",
                "time": "__TIME-306__",
                "author": "__USER6__",
                "text": "Menunggu pengecekan akhir."
              }
            ],
            "history": [
              {
                "id": "1042eff5-f4d4-469f-adae-4eb164668a76",
                "time": "__TIME-7206__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "3d414605-b571-4fe3-a271-feed4c377151",
                "time": "__TIME-1406__",
                "author": "__USER6__",
                "text": "Memindahkan ke Review"
              }
            ],
            "files": []
          },
          {
            "id": "a379456e-11e8-46b6-a8e3-336b5198db81",
            "title": "Cek absensi pelatihan",
            "column": "b3e5e4c0-deb9-417b-a6b0-086355ea259c",
            "description": "Proyek Operasional Internal. Cek absensi pelatihan. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Rendah",
            "label": "Review",
            "due": "__DAY2__",
            "assignees": [
              "__USER4__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan cek absensi pelatihan",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "52360e31-53b7-4856-aad9-4ac4da88f40a",
                "time": "__TIME-657__",
                "author": "__USER4__",
                "text": "Apakah hasil cek absensi pelatihan sudah sesuai brief?"
              },
              {
                "id": "b311ad53-d8fd-4997-a872-31f21b48d6ba",
                "time": "__TIME-307__",
                "author": "__USER6__",
                "text": "Menunggu pengecekan akhir."
              }
            ],
            "history": [
              {
                "id": "7f347ac2-4c1d-4683-a009-200da274bd15",
                "time": "__TIME-4900__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "f2b9102c-2734-44ed-a038-8b98a385b1d2",
                "time": "__TIME-1407__",
                "author": "__USER6__",
                "text": "Memindahkan ke Review"
              }
            ],
            "files": [],
            "source": "c0867650-2243-4b68-a8a4-054e0c253d7e",
            "cover": "orange"
          },
          {
            "id": "08df60d4-7f70-4592-aa06-80611a67eb71",
            "title": "Konfirmasi anggaran",
            "column": "b3e5e4c0-deb9-417b-a6b0-086355ea259c",
            "description": "Proyek Operasional Internal. Konfirmasi anggaran. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Urgent",
            "label": "QA",
            "due": "__DAY6__",
            "assignees": [
              "__USER6__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan konfirmasi anggaran",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": false
              }
            ],
            "comments": [
              {
                "id": "c02c6a60-9df9-4cfc-adaf-cfa16cadb728",
                "time": "__TIME-658__",
                "author": "__USER4__",
                "text": "Apakah hasil konfirmasi anggaran sudah sesuai brief?"
              },
              {
                "id": "43e6d7aa-814f-4b1c-aa5c-b6b3878187d9",
                "time": "__TIME-308__",
                "author": "__USER6__",
                "text": "Menunggu pengecekan akhir."
              }
            ],
            "history": [
              {
                "id": "4d6f0001-4a3f-4416-a220-70965bec3135",
                "time": "__TIME-7208__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "cb32c9f7-a5da-4824-a90b-dde695fd16e6",
                "time": "__TIME-1408__",
                "author": "__USER6__",
                "text": "Memindahkan ke Review"
              }
            ],
            "files": []
          },
          {
            "id": "fca9c610-000d-4994-a158-4ba7aeea344e",
            "title": "Tetapkan PIC",
            "column": "c64d0c18-4baf-484c-a6db-5c4fb241b60b",
            "description": "Proyek Operasional Internal. Tetapkan PIC. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Tinggi",
            "label": "Research",
            "due": "__DAY-1__",
            "assignees": [
              "__USER4__",
              "__USER6__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan tetapkan pic",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": true
              }
            ],
            "comments": [
              {
                "id": "1e5210b0-2318-442b-abc3-d66a7e79640a",
                "time": "__TIME-659__",
                "author": "__USER4__",
                "text": "Apakah hasil tetapkan pic sudah sesuai brief?"
              },
              {
                "id": "5fc51fb3-79a0-4cbf-ac9c-3f76d6e25eb2",
                "time": "__TIME-309__",
                "author": "__USER6__",
                "text": "Sudah disetujui."
              }
            ],
            "history": [
              {
                "id": "e5197033-030d-4eba-a8c7-5e845e0e820c",
                "time": "__TIME-7209__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "886e6fbf-f38d-4fb4-a26b-3e86805de6b6",
                "time": "__TIME-1409__",
                "author": "__USER6__",
                "text": "Memindahkan ke Done"
              }
            ],
            "files": []
          },
          {
            "id": "4cb4a4b1-e36b-4756-a0d7-720ca8239dad",
            "title": "Tinjau proses lama",
            "column": "c64d0c18-4baf-484c-a6db-5c4fb241b60b",
            "description": "Proyek Operasional Internal. Tinjau proses lama. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Sedang",
            "label": "Planning",
            "due": "__DAY-4__",
            "assignees": [
              "__USER6__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan tinjau proses lama",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": true
              }
            ],
            "comments": [
              {
                "id": "e3ab17e9-d0e4-4597-a5e9-dd134438d766",
                "time": "__TIME-660__",
                "author": "__USER4__",
                "text": "Apakah hasil tinjau proses lama sudah sesuai brief?"
              },
              {
                "id": "9387ba87-2e59-4d66-ab96-4e10df7c2170",
                "time": "__TIME-310__",
                "author": "__USER6__",
                "text": "Sudah disetujui."
              }
            ],
            "history": [
              {
                "id": "d12755d2-d307-49ee-a7d2-12fb5be4619d",
                "time": "__TIME-7210__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "eb6324c9-c058-44a7-a6b8-0bda7eed567a",
                "time": "__TIME-1410__",
                "author": "__USER6__",
                "text": "Memindahkan ke Done"
              }
            ],
            "files": [],
            "cover": "green"
          },
          {
            "id": "59cc8824-ca41-4ea1-a4e7-c158fca9f405",
            "title": "Rangkum masukan",
            "column": "c64d0c18-4baf-484c-a6db-5c4fb241b60b",
            "description": "Proyek Operasional Internal. Rangkum masukan. Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
            "priority": "Rendah",
            "label": "Setup",
            "due": "__DAY-7__",
            "assignees": [
              "__USER4__"
            ],
            "checks": [
              {
                "text": "Tinjau brief",
                "done": true
              },
              {
                "text": "Kerjakan rangkum masukan",
                "done": true
              },
              {
                "text": "Validasi bersama tim",
                "done": true
              }
            ],
            "comments": [
              {
                "id": "be08c521-da85-42dd-ab07-8929d7490da4",
                "time": "__TIME-661__",
                "author": "__USER4__",
                "text": "Apakah hasil rangkum masukan sudah sesuai brief?"
              },
              {
                "id": "7ab3e4cd-f14d-4b87-aba1-d3d30cb1ee1b",
                "time": "__TIME-311__",
                "author": "__USER6__",
                "text": "Sudah disetujui."
              }
            ],
            "history": [
              {
                "id": "c006780f-cb70-4cd1-ad85-7c7609670a78",
                "time": "__TIME-7211__",
                "author": "__USER6__",
                "text": "Membuat tugas"
              },
              {
                "id": "a56c5818-6e1c-4a8a-adcd-c2fc4eb91694",
                "time": "__TIME-1411__",
                "author": "__USER6__",
                "text": "Memindahkan ke Done"
              }
            ],
            "files": []
          }
        ],
        "shares": {}
      }
    ]
  }
]$data$;
begin
 if not exists(select 1 from auth.users) then raise notice 'Seed skipped. Create test accounts first or run npm run db:seed.'; return; end if;
 for n in 1..8 loop
  select id into strict user_id from auth.users where lower(email)=lower(emails[n]) and email_confirmed_at is not null;
  if user_id=any(seen) then raise exception 'Akun ganda'; end if;
  seen := array_append(seen,user_id);
  content := replace(content,'__USER'||(n-1)||'__',user_id::text);
 end loop;
 foreach n in array array[0,3,-2,1,4,2,6,-1,-4,-7] loop
  content := replace(content,'__DAY'||n||'__',to_char((stamp at time zone 'Asia/Jakarta')::date+n,'YYYY-MM-DD'));
 end loop;
 foreach n in array array[-5760,-5640,-5520,-5400,-5280,-5160,-5040,-4920,-650,-300,-7200,-651,-301,-7201,-652,-302,-7202,-653,-303,-4900,-1403,-654,-304,-7204,-1404,-655,-305,-7205,-1405,-656,-306,-7206,-1406,-657,-307,-1407,-658,-308,-7208,-1408,-659,-309,-7209,-1409,-660,-310,-7210,-1410,-661,-311,-7211,-1411] loop
  content := replace(content,'__TIME'||n||'__',to_char((stamp at time zone 'UTC')+n*interval '1 minute','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'));
 end loop;
 for item in select value from jsonb_array_elements(content::jsonb) loop
  item := jsonb_set(item,'{invites}','[]'::jsonb);
  if item->>'id'='2b15e3f2-1c36-48bf-ad93-848124b9c4a5' and not exists(select 1 from storage.objects where bucket_id='flowspace' and name='2b15e3f2-1c36-48bf-ad93-848124b9c4a5/bb591869-e37b-495d-af41-ca3af9bce9ea') then
   item := jsonb_set(item,'{projects,0,tasks,3,files}','[]'::jsonb);
  end if;
  insert into public.fs_spaces(id,version,data) values ((item->>'id')::uuid,0,item) on conflict (id) do nothing;
 end loop;
end $seed$;
commit;
-- SQL-only setup: issue the invitation from Anggota in the app.
