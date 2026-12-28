import { useState } from 'react'
import { euCountries } from './euCountries'

export function CountryField() {
  const [region, setRegion] = useState('')
  return <>
    <label className="field"><span>País o región</span>
      <select required value={region} name={region === 'EU' ? undefined : 'countryCode'} onChange={e => setRegion(e.target.value)}>
        <option disabled value="">Elegí tu país o región</option>
        <option value="AR">Argentina · ARS</option><option value="US">Estados Unidos · USD</option>
        <option value="BR">Brasil · BRL</option><option value="EU">Unión Europea · EUR</option>
      </select>
    </label>
    {region === 'EU' && <label className="field"><span>País de la Unión Europea</span>
      <select required name="countryCode" defaultValue="">
        <option disabled value="">Elegí tu país</option>
        {Object.entries(euCountries).map(([code,name]) => <option key={code} value={code}>{name}</option>)}
      </select>
    </label>}
  </>
}
