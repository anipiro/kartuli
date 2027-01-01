# Georgian letters for people who do not read Georgian

Georgian has 33 letters, one sound each. Everyday text has no capital letters. Copy letters from this table when you write tests.

| Letter | `toLatin` | `normalize` | Code point |
| --- | --- | --- | --- |
| ა | a | ა | U+10D0 |
| ბ | b | ბ | U+10D1 |
| გ | g | გ | U+10D2 |
| დ | d | დ | U+10D3 |
| ე | e | ე | U+10D4 |
| ვ | v | ვ | U+10D5 |
| ზ | z | ზ | U+10D6 |
| თ | t | თ | U+10D7 |
| ი | i | ი | U+10D8 |
| კ | k' | ქ | U+10D9 |
| ლ | l | ლ | U+10DA |
| მ | m | მ | U+10DB |
| ნ | n | ნ | U+10DC |
| ო | o | ო | U+10DD |
| პ | p' | ფ | U+10DE |
| ჟ | zh | ჟ | U+10DF |
| რ | r | რ | U+10E0 |
| ს | s | ს | U+10E1 |
| ტ | t' | თ | U+10E2 |
| უ | u | უ | U+10E3 |
| ფ | p | ფ | U+10E4 |
| ქ | k | ქ | U+10E5 |
| ღ | gh | გ | U+10E6 |
| ყ | q' | ქ | U+10E7 |
| შ | sh | შ | U+10E8 |
| ჩ | ch | ჩ | U+10E9 |
| ც | ts | ც | U+10EA |
| ძ | dz | ძ | U+10EB |
| წ | ts' | ც | U+10EC |
| ჭ | ch' | ჩ | U+10ED |
| ხ | kh | ხ | U+10EE |
| ჯ | j | ჯ | U+10EF |
| ჰ | h | ჰ | U+10F0 |

`normalize` gives some letters the same form on purpose, because casual Latin typing cannot tell them apart.

`tsh` and `dzh` are ambiguous in Latin: `ts` can be the letter ც or თ followed by ს, and `dz` can be ძ or დ followed by ზ. A middle dot (·, U+00B7) marks the pair that everyday Georgian words do not have:

| Georgian | `toLatin` | read back as |
| --- | --- | --- |
| საათში (in an hour) | `saatshi` | საათში |
| ალცჰაიმერი (Alzheimer) | `alts·haimeri` | ალცჰაიმერი |
| ბრეთსი | `bret·si` | ბრეთსი |
| ბრედზა | `bred·za` | ბრედზა |

Handy test words: წყალი (water), ვარდი (rose), სახლი (house), თბილისი (Tbilisi), გამარჯობა (hello).
