interface DiaryReflectionFieldProps {
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}

export default function DiaryReflectionField({
  value,
  disabled,
  onChange,
}: DiaryReflectionFieldProps) {
  return (
    <div className="diary-editor__field">
      <label htmlFor="diary-reflection">
        오늘의 한줄평 (선택)
      </label>

      <p
        id="diary-reflection-help"
        style={{
          margin: '6px 0 10px',
          fontSize: '0.85rem',
          lineHeight: 1.6,
          color: '#758078',
        }}
      >
        오늘은 어땠나요? 느낀 점이나 내일의 다짐을 직접 남겨보세요.
      </p>

      <input
        id="diary-reflection"
        aria-describedby="diary-reflection-help"
        type="text"
        maxLength={200}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        placeholder="예: 작은 일을 마무리해 뿌듯했다. 내일은 여유 있게 시작하고 싶다."
        style={{
          boxSizing: 'border-box',
          width: '100%',
          minWidth: 0,
          minHeight: 48,
          border: '1px solid #dfe3d9',
          borderRadius: 12,
          padding: '12px 14px',
          font: 'inherit',
          background: '#fff',
          color: '#354139',
        }}
      />

      <p
        style={{
          margin: '6px 0 0',
          fontSize: '0.75rem',
          color: '#758078',
        }}
      >
        {value.length}/200자 · 일기와 함께 저장됩니다.
      </p>
    </div>
  );
}