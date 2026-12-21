-- Mô phỏng thiết kế, chỉ chạy trong phiên thử riêng. Không dùng làm migration.
BEGIN;
SET LOCAL search_path = pg_temp, pg_catalog;
SET LOCAL TIME ZONE 'UTC';
SET LOCAL plpgsql.check_asserts = on;

CREATE TEMP TABLE categories (
    id uuid PRIMARY KEY,
    name text NOT NULL CHECK (name ~ '[^[:space:]]')
);

CREATE TEMP TABLE goals (
    id uuid PRIMARY KEY,
    category_id uuid REFERENCES categories ON DELETE SET NULL,
    name text NOT NULL CHECK (name ~ '[^[:space:]]'),
    target_value numeric,
    unit text CHECK (unit ~ '[^[:space:]]'),
    deadline date,
    archived_at timestamptz
);

CREATE TEMP TABLE goal_monthly_targets (
    goal_id uuid REFERENCES goals,
    month_start date CHECK (extract(day FROM month_start) = 1),
    target_sessions integer NOT NULL CHECK (target_sessions > 0),
    PRIMARY KEY (goal_id, month_start)
);

CREATE TEMP TABLE activities (
    id uuid PRIMARY KEY,
    goal_id uuid NOT NULL REFERENCES goals,
    scheduled_on date NOT NULL,
    commitment text NOT NULL CHECK (commitment IN ('committed', 'flexible')),
    checked_at timestamptz,
    makeup_for_id uuid REFERENCES activities,
    series_id uuid,
    occurrence_on date,
    CHECK (checked_at IS NULL OR scheduled_on <= (checked_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date),
    CHECK (makeup_for_id IS NULL OR makeup_for_id <> id),
    CHECK ((series_id IS NULL) = (occurrence_on IS NULL)),
    UNIQUE (series_id, occurrence_on)
);
CREATE INDEX activities_calendar ON activities (scheduled_on, goal_id);
CREATE INDEX activities_by_goal ON activities (goal_id, scheduled_on);

CREATE TEMP TABLE progress_records (
    id uuid PRIMARY KEY,
    goal_id uuid NOT NULL REFERENCES goals,
    measured_at timestamptz NOT NULL,
    value numeric NOT NULL
);
CREATE INDEX progress_latest ON progress_records (goal_id, measured_at DESC, id DESC);

-- Đồng hồ giả lập chuyển từ ngày 30/1 sang rạng sáng 1/2 trong bài thử.
CREATE TEMP TABLE test_clock (instant timestamptz NOT NULL);
INSERT INTO test_clock VALUES ('2027-01-30 10:00Z');
CREATE TEMP VIEW local_clock AS
SELECT (instant AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS today FROM test_clock;

CREATE TEMP VIEW monthly_review AS
WITH facts AS (
    SELECT scheduled_on, checked_at IS NOT NULL AND scheduled_on <= today AS done,
           commitment = 'committed' AND scheduled_on < today AS due
    FROM activities CROSS JOIN local_clock
)
SELECT date_trunc('month', scheduled_on::timestamp)::date AS month_start,
       count(*) FILTER (WHERE due) AS promised,
       count(*) FILTER (WHERE due AND done) AS kept,
       count(*) FILTER (WHERE done) AS sessions,
       count(DISTINCT scheduled_on) FILTER (WHERE done) AS active_days
FROM facts GROUP BY 1;

DO $test$
DECLARE
    english uuid := gen_random_uuid();
    sport uuid := gen_random_uuid();
    exam uuid := gen_random_uuid();
    practice uuid := gen_random_uuid();
    match_id uuid := gen_random_uuid();
    missed uuid := gen_random_uuid();
    moved uuid := gen_random_uuid();
    series uuid := gen_random_uuid();
    jan date := DATE '2027-01-01';
    feb date := DATE '2027-02-01';
    midnight timestamptz := TIMESTAMPTZ '2027-01-31 17:00Z';
BEGIN
    INSERT INTO goals (id, name) VALUES (english, 'IELTS'), (sport, 'Cầu lông'), (exam, 'AWS');
    BEGIN
        INSERT INTO goals (id, name) VALUES (gen_random_uuid(), E' \t ');
        RAISE EXCEPTION 'Tên trắng phải bị từ chối';
    EXCEPTION WHEN check_violation THEN NULL;
    END;

    INSERT INTO goal_monthly_targets VALUES (english, jan, 12), (english, feb, 8);
    UPDATE goal_monthly_targets SET target_sessions = 10 WHERE goal_id = english AND month_start = jan;
    ASSERT (SELECT target_sessions = 8 FROM goal_monthly_targets WHERE goal_id = english AND month_start = feb),
        'Chỉ tiêu tháng sau phải độc lập';
    BEGIN
        INSERT INTO goal_monthly_targets VALUES (english, jan, 15);
        RAISE EXCEPTION 'Trùng chỉ tiêu tháng';
    EXCEPTION WHEN unique_violation THEN NULL;
    END;

    INSERT INTO progress_records VALUES (gen_random_uuid(), english, '2027-01-14 10:00Z', 5.5);
    INSERT INTO activities (id, goal_id, scheduled_on, commitment) VALUES
        (match_id, sport, jan, 'committed'), (practice, english, jan, 'flexible');
    INSERT INTO activities (id, goal_id, scheduled_on, commitment)
        VALUES (practice, english, jan, 'flexible') ON CONFLICT (id) DO NOTHING;
    ASSERT (SELECT count(*) = 2 FROM activities), 'Gửi lại yêu cầu tạo buổi';

    UPDATE activities SET checked_at = '2027-01-01 13:00Z' WHERE id = practice AND checked_at IS NULL;
    ASSERT (SELECT promised = 1 AND kept = 0 AND sessions = 1 FROM monthly_review WHERE month_start = jan),
        'Linh hoạt không bù được cam kết';
    UPDATE activities SET checked_at = NULL WHERE id = practice;
    UPDATE activities SET checked_at = '2027-01-01 12:00Z' WHERE id = match_id AND checked_at IS NULL;
    ASSERT (SELECT promised = 1 AND kept = 1 AND sessions = 1 FROM monthly_review WHERE month_start = jan),
        'Bỏ qua buổi linh hoạt';
    UPDATE activities SET checked_at = '2027-01-01 13:00Z' WHERE id = practice AND checked_at IS NULL;
    UPDATE activities SET checked_at = now() WHERE id = practice AND checked_at IS NULL;
    ASSERT NOT FOUND, 'Gửi lại yêu cầu đánh dấu không đổi thời điểm ghi nhận';
    ASSERT (SELECT sessions = 2 AND active_days = 1 AND kept = 1 FROM monthly_review WHERE month_start = jan),
        'Hai buổi trong một ngày';

    INSERT INTO activities (id, goal_id, scheduled_on, commitment, series_id, occurrence_on)
        VALUES (moved, exam, jan + 30, 'committed', series, jan + 30);
    UPDATE activities SET scheduled_on = feb + 1 FROM local_clock
        WHERE id = moved AND checked_at IS NULL AND scheduled_on >= today AND feb + 1 >= today;
    ASSERT FOUND, 'Được dời lịch trước hạn';
    INSERT INTO activities (id, goal_id, scheduled_on, commitment, series_id, occurrence_on)
        VALUES (gen_random_uuid(), exam, jan + 30, 'committed', series, jan + 30)
        ON CONFLICT (series_id, occurrence_on) DO NOTHING;
    ASSERT NOT FOUND, 'Tạo lại chuỗi không làm sống lại buổi đã dời';
    ASSERT (SELECT count(*) = 1 AND min(scheduled_on) = feb + 1 FROM activities WHERE series_id = series),
        'Dời qua tháng giữ đúng một buổi';

    INSERT INTO activities (id, goal_id, scheduled_on, commitment)
        VALUES (missed, english, jan + 30, 'committed');
    UPDATE test_clock SET instant = midnight - interval '1 second';
    ASSERT (SELECT promised = 1 FROM monthly_review WHERE month_start = jan), '23:59:59 chưa đến hạn';
    UPDATE test_clock SET instant = midnight;
    ASSERT (SELECT promised = 2 FROM monthly_review WHERE month_start = jan), '00:00:00 vừa chốt ngày';
    UPDATE test_clock SET instant = midnight + interval '5 minutes';
    UPDATE activities SET scheduled_on = feb + 1 FROM local_clock
        WHERE id = missed AND checked_at IS NULL AND scheduled_on >= today AND feb + 1 >= today;
    ASSERT NOT FOUND, 'Không được dời cam kết đã lỡ';
    BEGIN
        UPDATE activities SET checked_at = midnight WHERE id = moved;
        RAISE EXCEPTION 'Không được đánh dấu trước ngày thực hiện';
    EXCEPTION WHEN check_violation THEN NULL;
    END;

    -- Chỉ ca đầu hợp lệ. Các ca còn lại sai mục tiêu, đã làm xong hoặc chưa tới ngày.
    WITH requests(goal, original) AS (
        VALUES (english, missed), (sport, missed), (english, practice), (exam, moved)
    )
    INSERT INTO activities (id, goal_id, scheduled_on, commitment, checked_at, makeup_for_id)
    SELECT gen_random_uuid(), goal, today, 'flexible', midnight + interval '4 minutes', original
    FROM requests JOIN activities a ON a.id = original AND a.goal_id = goal
    CROSS JOIN local_clock
    WHERE a.checked_at IS NULL AND a.scheduled_on < today;
    ASSERT (SELECT count(*) = 1 AND bool_and(goal_id = english AND makeup_for_id = missed)
            FROM activities WHERE makeup_for_id IS NOT NULL), 'Chỉ bù đúng mục tiêu và buổi đã lỡ';
    ASSERT (SELECT promised = 2 AND kept = 1 AND sessions = 2 FROM monthly_review WHERE month_start = jan),
        'Học bù tháng 2 vẫn giữ buổi lỡ tháng 1';
    ASSERT (SELECT promised = 0 AND kept = 0 AND sessions = 1 FROM monthly_review WHERE month_start = feb),
        'Buổi bù tính vào tháng 2, không sinh cam kết mới';
    INSERT INTO activities (id, goal_id, scheduled_on, commitment, checked_at)
        VALUES (gen_random_uuid(), sport, feb, 'committed', midnight + interval '1 minute');
    ASSERT (SELECT promised = 0 AND kept = 0 AND sessions = 2 FROM monthly_review WHERE month_start = feb),
        'Cam kết hôm nay chưa chốt tỷ lệ dù đã thực hiện';
    INSERT INTO activities (id, goal_id, scheduled_on, commitment, checked_at)
        VALUES (gen_random_uuid(), sport, jan + 30, 'committed', midnight + interval '2 minutes');
    ASSERT (SELECT promised = 3 AND kept = 2 AND sessions = 3 FROM monthly_review WHERE month_start = jan),
        'Ghi nhận muộn vẫn tính theo ngày thực hiện';
    ASSERT (SELECT count(*) = 1 AND max(value) = 5.5 FROM progress_records WHERE goal_id = english),
        'Số buổi không tự đổi điểm thi';
END
$test$;

SELECT * FROM monthly_review ORDER BY month_start;
ROLLBACK;
