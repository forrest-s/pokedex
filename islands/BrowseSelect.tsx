interface BrowseSelectProps {
  label: string;
  param: string; // the query parameter this sets, such as "letter"
  allLabel: string;
  options: Array<{ value: string; label: string; disabled?: boolean }>;
  current?: string;
  otherFilter?: string; // the other dropdown's filter to keep, such as "gen=1"
}

// A dropdown that opens /pokemon filtered by the chosen option.
export default function BrowseSelect(props: BrowseSelectProps) {
  const { label, param, allLabel, options, current = "", otherFilter } = props;

  return (
    <select
      class="browse-select"
      aria-label={label}
      autocomplete="off"
      onChange={(event) => {
        const { value } = event.currentTarget;
        // Put the old choice back, so the back button returns to a page whose
        // dropdown still matches its list.
        event.currentTarget.value = current;
        const params = new URLSearchParams(otherFilter);
        if (value) params.set(param, value);
        location.href = params.size > 0 ? `/pokemon?${params}` : "/pokemon";
      }}
    >
      <option value="" selected={current === ""}>{allLabel}</option>
      {options.map((option) => (
        <option
          key={option.value}
          value={option.value}
          selected={option.value === current}
          disabled={option.disabled}
        >
          {option.label}
        </option>
      ))}
    </select>
  );
}
