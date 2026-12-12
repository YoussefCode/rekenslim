import { createContext, useContext } from 'react';
import FormattedSiteText from './FormattedSiteText';

export interface SelectedSiteText {
  key: string;
  value: string;
  defaultValue: string;
}

export const WebsiteEditingContext = createContext({
  editing: false,
  startEditing: () => {},
  selectText: (_text: SelectedSiteText) => {},
});

export function EditableSiteText({ textKey, value, defaultValue }: { textKey: string; value: string; defaultValue: string }) {
  const { editing, selectText } = useContext(WebsiteEditingContext);
  if (!editing) return <FormattedSiteText value={value} />;

  const select = () => selectText({ key: textKey, value, defaultValue });
  return <span
    data-testid={`editable-${textKey}`}
    role="button"
    tabIndex={0}
    title="Klik om deze tekst te wijzigen"
    aria-label={`Tekst wijzigen: ${value || 'Lege tekst'}`}
    className="cursor-text rounded-sm outline outline-1 outline-dashed outline-offset-2 hover:outline-2 focus-visible:outline-2"
    style={{ outlineColor: 'currentColor' }}
    onClick={event => { event.preventDefault(); event.stopPropagation(); select(); }}
    onKeyDown={event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault(); event.stopPropagation(); select();
      }
    }}
  >{value ? <FormattedSiteText value={value} /> : <span className="text-xs">[Lege tekst]</span>}</span>;
}