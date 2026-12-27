-- CreateEnum
CREATE TYPE "FavoriteSection" AS ENUM ('films', 'books', 'games', 'jpop', 'kpop');

-- CreateTable
CREATE TABLE "media" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "data" BYTEA NOT NULL,
    "content_type" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "profile" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "use_discord_avatar" BOOLEAN NOT NULL DEFAULT true,
    "avatar_link" TEXT NOT NULL DEFAULT '',
    "avatar_upload" TEXT,
    "use_avatar_upload" BOOLEAN NOT NULL DEFAULT false,
    "header_link" TEXT NOT NULL DEFAULT '',
    "header_upload" TEXT,
    "use_header_upload" BOOLEAN NOT NULL DEFAULT false,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "favorites" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "section" "FavoriteSection" NOT NULL,
    "title" TEXT NOT NULL,
    "caption" TEXT NOT NULL DEFAULT '',
    "order" INTEGER NOT NULL,
    "image_link" TEXT NOT NULL DEFAULT '',
    "image_upload" TEXT,
    "use_image_upload" BOOLEAN NOT NULL DEFAULT false,
    "logo_link" TEXT NOT NULL DEFAULT '',
    "logo_upload" TEXT,
    "use_logo_upload" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "favorites_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "favorites_section_order_idx" ON "favorites"("section", "order");


INSERT INTO "profile" ("id") VALUES (1);

INSERT INTO "favorites" ("section", "title", "caption", "image_link", "logo_link", "order") VALUES
  ('films', 'Portrait of a Lady on Fire', 'Céline Sciamma • 2019', 'https://image.tmdb.org/t/p/w500/2LquGwEhbg3soxSCs9VNyh5VJd9.jpg', '', 0),
  ('films', 'La La Land', 'Damien Chazelle • 2016', 'https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg', '', 1),
  ('films', '5 Centimeters per Second', 'Makoto Shinkai • 2007', 'https://image.tmdb.org/t/p/w500/dFipUR6W0y3PPkuVS8gjFd929m2.jpg', '', 2),
  ('films', 'Drive My Car', 'Ryusuke Hamaguchi • 2021', 'https://image.tmdb.org/t/p/w500/znXps7wPyYq8UDCfeyO2vfEIeRS.jpg', '', 3),
  ('films', 'Better Days', 'Derek Tsang Kwok-cheung • 2019', 'https://image.tmdb.org/t/p/w500/csVZ2ZQCj98XdZoCuW1aixMYJ0W.jpg', '', 4),
  ('books', 'Heaven', 'Mieko Kawakami • 2009', 'https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/1644426283i/56927764.jpg', '', 0),
  ('books', 'Madonna in a Fur Coat', 'Sabahattin Ali • 1943', 'https://image.gramedia.net/rs:fit:0:0/plain/https://cdn.gramedia.com/uploads/product-metas/nxx5n1rata.jpg', '', 1),
  ('books', 'Animal Farm', 'George Orwell • 1945', 'https://image.gramedia.net/rs:fit:0:0/plain/https://cdn.gramedia.com/uploads/products/n-a-a9nv8-.jpg', '', 2),
  ('games', 'Baldur''s Gate 3', '2023', 'https://images.igdb.com/igdb/image/upload/t_cover_big/co670h.jpg', '', 0),
  ('games', 'Clair Obscur: Expedition 33', '2025', 'https://images.igdb.com/igdb/image/upload/t_cover_big/co9gam.jpg', '', 1),
  ('games', 'Bioshock Infinite', '2013', 'https://images.igdb.com/igdb/image/upload/t_cover_big/co2n12.jpg', '', 2),
  ('games', 'Cyberpunk 2077', '2020', 'https://images.igdb.com/igdb/image/upload/t_cover_big/coaih8.jpg', '', 3),
  ('games', 'Final Fantasy IX', '2000', 'https://images.igdb.com/igdb/image/upload/t_cover_big/co2unc.jpg', '', 4),
  ('jpop', 'Saito Asuka', 'Nogizaka46', 'https://pbs.twimg.com/media/FyZiyTOacAECbuZ?format=jpg&name=large', 'https://upload.wikimedia.org/wikipedia/commons/9/92/Nogizaka46_logo.png', 0),
  ('jpop', 'Sasaki Kumi', 'Hinatazaka46', 'https://pbs.twimg.com/media/GRKIcPaa8AAtVlc?format=jpg&name=medium', 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Hinatazaka46_logomark_2021.svg/500px-Hinatazaka46_logomark_2021.svg.png', 1),
  ('jpop', 'Morita Hikaru', 'Sakurazaka46', 'https://pbs.twimg.com/media/HEZ5LiAbkAEXhKf?format=jpg&name=medium', 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Sakurazaka46_logo.svg/500px-Sakurazaka46_logo.svg.png', 2),
  ('jpop', '・・・・・・・・・', '', 'https://i.discogs.com/iZbUX56RnwXLiiYqzRNRlBPYcbida8TOlAOJ5uQbRe8/rs:fit/g:sm/q:90/h:600/w:449/czM6Ly9kaXNjb2dz/LWRhdGFiYXNlLWlt/YWdlcy9BLTU5NDU1/MTctMTUxNDkzNzg4/Ni01MTk2LmpwZWc.jpeg', 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/Tokyo_Tsukurou.svg/960px-Tokyo_Tsukurou.svg.png', 3),
  ('jpop', 'Sheena Ringo', '', 'https://64.media.tumblr.com/7fe00ced5d69da47e24584569bf655c5/7d3952167c9d7f91-52/s540x810/f12bcdd2c078b346b87e694d848aaaa2d4289f3a.jpg', 'https://i.namu.wiki/i/dB1Omb8xQhvqCxlLSVsfCM14ls8HFg8eQEmDirhVxXZpGBym-f03WLsUfdKSh7yolCQd0sebjhwqC4UkFm0e1w.webp', 4),
  ('jpop', 'Tommy February6', '', 'https://r2.theaudiodb.com/images/media/artist/thumb/uusxtu1455568043.jpg', 'https://r2.theaudiodb.com/images/media/artist/logo/tommy-february6-51a71fd44ca40.png', 5),
  ('jpop', 'Utada Hikaru', '', 'https://r2.theaudiodb.com/images/media/album/thumb/distance-4dfe828a647e7.jpg', '/assets/hikki.jpg', 6),
  ('jpop', 'Wednesday Campanella', '', 'https://numero.jp/wp-content/uploads/2022/05/utaha_1.jpg', 'https://www.cdjournal.com/image/jacket/large/Z3/Z324015310.jpg', 7),
  ('jpop', 'BABYMETAL', '', 'https://static-spur.hpplus.jp/upload/image/manager/141/KZk0iHU-1200.jpg', 'https://cdn.shopify.com/s/files/1/0946/1573/2592/files/4th_BMlogo_glass_FIX_v1_f9090826-4d0d-479c-a103-a2cf45703537.png?v=1743431945', 8),
  ('kpop', 'Haseul', 'LOONA / ARTMS', '/assets/haseul.mp4', 'https://upload.wikimedia.org/wikipedia/commons/3/3f/LOONA_Logo.jpg', 0),
  ('kpop', 'Kotone', 'TripleS', '/assets/kotone.mp4', 'https://static.wikitide.net/tripleswiki/3/3a/TripleS_logo_cube.png', 1),
  ('kpop', 'Yuha', 'Hearts2Hearts', 'https://64.media.tumblr.com/061f5e0b574bb5fef1e63778267e45bc/ed067913c0131348-58/s2048x3072/e38c74f9620f6d6f2eaefc00d64ec921648376e4.jpg', 'https://i.pinimg.com/originals/9f/79/4a/9f794aa34348d15f8a07e99006275b03.png', 2),
  ('kpop', 'Moon Sua', 'Billlie', 'https://pbs.twimg.com/media/G_Mj19XbcAATv3V?format=jpg&name=4096x4096', 'https://www.daebak.de/media/e6/8d/9a/1732157720/billlie_logo.png?ts=1746136561', 3),
  ('kpop', 'Yves', '', 'https://64.media.tumblr.com/fd91c0f1a76b28ca88fcb380cf50cb12/094261d9ec58fa16-f9/s2048x3072/f9211ae24e61f1d3a3944f4051d59e3a850b0b73.jpg', 'https://www.daebak.de/media/36/ba/1a/1753710816/yves-logo.png?ts=1753710816', 4),
  ('kpop', 'Haewon', 'NMIXX', 'https://pbs.twimg.com/media/G13GLzib0AIfnVA?format=jpg&name=4096x4096', 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/NMIXX_logo.svg/960px-NMIXX_logo.svg.png?_=20250401074026', 5),
  ('kpop', 'JiU', 'Dreamcatcher / UAU', 'https://64.media.tumblr.com/ed864e4658d098238ac9e35bba51cbc2/28db1430b189b841-6a/s2048x3072/59e5cdb7b0f0f7fd7647a4315fd3728aa6a8bce8.pnj', '/assets/uau.png', 6);
