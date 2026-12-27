import React from 'react';
import {Composition, Folder} from 'remotion';
import {MinimalSuico} from './estilos/MinimalSuico';
import {PapelRecortadoLeve} from './estilos/PapelRecortadoLeve';
import {TerminalTecnico} from './estilos/TerminalTecnico';
import {VerticalDados} from './estilos/VerticalDados';
import {VerticalLegendas} from './estilos/VerticalLegendas';
import {VerticalPrint} from './estilos/VerticalPrint';
import {ADv001} from './videos/adv001/ADv001';
import * as ADV001 from './videos/adv001/ADv001';
import {ADv001Quadrado} from './videos/adv001/ADv001Quadrado';
import * as ADV001Q from './videos/adv001/ADv001Quadrado';
import {ADv002} from './videos/adv002/ADv002';
import * as ADV002 from './videos/adv002/ADv002';
import {ADv002Quadrado} from './videos/adv002/ADv002Quadrado';
import * as ADV002Q from './videos/adv002/ADv002Quadrado';
import {ADv003} from './videos/adv003/ADv003';
import * as ADV003 from './videos/adv003/ADv003';
import {ADv003Quadrado} from './videos/adv003/ADv003Quadrado';
import * as ADV003Q from './videos/adv003/ADv003Quadrado';
import {ADv004} from './videos/adv004/ADv004';
import * as ADV004 from './videos/adv004/ADv004';
import {ADv004Quadrado} from './videos/adv004/ADv004Quadrado';
import * as ADV004Q from './videos/adv004/ADv004Quadrado';
import {ADv005} from './videos/adv005/ADv005';
import * as ADV005 from './videos/adv005/ADv005';
import {ADv005Quadrado} from './videos/adv005/ADv005Quadrado';
import * as ADV005Q from './videos/adv005/ADv005Quadrado';
import {Live147} from './videos/live147/Live147';
import {ENv001, ENv001Quadrado} from './videos/env001/ENv001';
import {ENv002, ENv002Quadrado} from './videos/env002/ENv002';
import * as ENV002 from './videos/env002/ENv002';
import {ENv003, ENv003Quadrado} from './videos/env003/ENv003';
import * as ENV003 from './videos/env003/ENv003';
import * as ENV001 from './videos/env001/ENv001';
import {ENv005, ENv005Quadrado} from './videos/env005/ENv005';
import {ENv007, ENv007Quadrado} from './videos/env007/ENv007';
import * as ENV007 from './videos/env007/ENv007';
import {ENv021, ENv021Quadrado} from './videos/env021/ENv021';
import * as ENV021 from './videos/env021/ENv021';
import {ENv022, ENv022Quadrado} from './videos/env022/ENv022';
import * as ENV022 from './videos/env022/ENv022';
import {ENv023, ENv023Quadrado} from './videos/env023/ENv023';
import * as ENV023 from './videos/env023/ENv023';
import {ENv024, ENv024Quadrado} from './videos/env024/ENv024';
import * as ENV024 from './videos/env024/ENv024';
import {ENv031, ENv031Quadrado} from './videos/env031/ENv031';
import * as ENV031 from './videos/env031/ENv031';
import {ADvVenda001, ADvVenda001Quadrado} from './videos/advvenda001/ADvVenda001';
import * as ADVVENDA001 from './videos/advvenda001/ADvVenda001';
import {ADvVenda002, ADvVenda002Quadrado} from './videos/advvenda002/ADvVenda002';
import * as ADVVENDA002 from './videos/advvenda002/ADvVenda002';
import {ADvVenda003, ADvVenda003Quadrado} from './videos/advvenda003/ADvVenda003';
import * as ADVVENDA003 from './videos/advvenda003/ADvVenda003';
import {ADvVenda004, ADvVenda004Quadrado} from './videos/advvenda004/ADvVenda004';
import * as ADVVENDA004 from './videos/advvenda004/ADvVenda004';
import {ADv004aEd07, ADv004aEd07Quadrado} from './videos/adv004a/ADv004a';
import * as ADV004A from './videos/adv004a/ADv004a';
import {ADv004bEd07, ADv004bEd07Quadrado} from './videos/adv004b/ADv004b';
import * as ADV004B from './videos/adv004b/ADv004b';
import {ADv004cEd07, ADv004cEd07Quadrado} from './videos/adv004c/ADv004c';
import * as ADV004C from './videos/adv004c/ADv004c';
import {ADv004cEd07Motion, ADv004cEd07MotionQuadrado} from './videos/adv004cmotion/ADv004cMotion';
import {ADv001aEd07, ADv001aEd07Quadrado} from './videos/adv001aed07/ADv001aEd07';
import * as ADV001AED07 from './videos/adv001aed07/ADv001aEd07';
import {ADv001bEd07, ADv001bEd07Quadrado} from './videos/adv001bed07/ADv001bEd07';
import * as ADV001BED07 from './videos/adv001bed07/ADv001bEd07';
import * as ENV005 from './videos/env005/ENv005';
import {ENv006, ENv006Quadrado} from './videos/env006/ENv006';
import * as ENV006 from './videos/env006/ENv006';
import * as LIVE147 from './videos/live147/Live147';
import {ADv001cEd07, ADv001cEd07Quadrado} from './videos/adv001ced07/ADv001cEd07';
import * as ADV001CED07 from './videos/adv001ced07/ADv001cEd07';

const FPS = 30;
const SEIS_SEGUNDOS = 6 * FPS;
import {ADv002Ed07, ADv002Ed07Curto, ADv002Ed07CurtoQuadrado, ADv002Ed07Quadrado, Destaque, DURACAO as DURACAO_ADV002ED07, DURACAO_CURTO, duracaoDestaque} from './videos/adv002ed07/ADv002Ed07';

export const RemotionRoot: React.FC = () => (
  <>
    {/* Exemplos que rodam sem nenhum vídeo. Servem de referência de estilo, não de padrão fixo. */}
    <Folder name="Estilos">
      <Composition id="MinimalSuico" component={MinimalSuico} width={1920} height={1080} fps={FPS} durationInFrames={SEIS_SEGUNDOS} />
      <Composition id="TerminalTecnico" component={TerminalTecnico} width={1920} height={1080} fps={FPS} durationInFrames={SEIS_SEGUNDOS} />
      <Composition id="PapelRecortadoLeve" component={PapelRecortadoLeve} width={1920} height={1080} fps={FPS} durationInFrames={SEIS_SEGUNDOS} />
      <Composition id="VerticalLegendas" component={VerticalLegendas} width={1080} height={1920} fps={FPS} durationInFrames={SEIS_SEGUNDOS} />
      <Composition id="VerticalPrint" component={VerticalPrint} width={1080} height={1920} fps={FPS} durationInFrames={SEIS_SEGUNDOS} />
      <Composition id="VerticalDados" component={VerticalDados} width={1080} height={1920} fps={FPS} durationInFrames={SEIS_SEGUNDOS} />
    </Folder>

    {/* Seus vídeos entram aqui: um <Folder name="001-slug"> por projeto, com o código em src/videos/<slug>/. */}
    <Folder name="001-ADv001">
      <Composition id="ADv001" component={ADv001} width={ADV001.W} height={ADV001.H} fps={ADV001.FPS} durationInFrames={ADV001.DURACAO} />
      <Composition id="ADv001Quadrado" component={ADv001Quadrado} width={ADV001Q.W} height={ADV001Q.H} fps={ADV001Q.FPS} durationInFrames={ADV001Q.DURACAO} />
    </Folder>
    <Folder name="001-ADv002">
      <Composition id="ADv002" component={ADv002} width={ADV002.W} height={ADV002.H} fps={ADV002.FPS} durationInFrames={ADV002.DURACAO} />
      <Composition id="ADv002Quadrado" component={ADv002Quadrado} width={ADV002Q.W} height={ADV002Q.H} fps={ADV002Q.FPS} durationInFrames={ADV002Q.DURACAO} />
    </Folder>
    <Folder name="001-ADv003">
      <Composition id="ADv003" component={ADv003} width={ADV003.W} height={ADV003.H} fps={ADV003.FPS} durationInFrames={ADV003.DURACAO} />
      <Composition id="ADv003Quadrado" component={ADv003Quadrado} width={ADV003Q.W} height={ADV003Q.H} fps={ADV003Q.FPS} durationInFrames={ADV003Q.DURACAO} />
    </Folder>
    <Folder name="001-ADv004">
      <Composition id="ADv004" component={ADv004} width={ADV004.W} height={ADV004.H} fps={ADV004.FPS} durationInFrames={ADV004.DURACAO} />
      <Composition id="ADv004Quadrado" component={ADv004Quadrado} width={ADV004Q.W} height={ADV004Q.H} fps={ADV004Q.FPS} durationInFrames={ADV004Q.DURACAO} />
    </Folder>
    <Folder name="001-ADv005">
      <Composition id="ADv005" component={ADv005} width={ADV005.W} height={ADV005.H} fps={ADV005.FPS} durationInFrames={ADV005.DURACAO} />
      <Composition id="ADv005Quadrado" component={ADv005Quadrado} width={ADV005Q.W} height={ADV005Q.H} fps={ADV005Q.FPS} durationInFrames={ADV005Q.DURACAO} />
    </Folder>
    <Folder name="002-LIVE147">
      <Composition id="Live147" component={Live147} width={LIVE147.W} height={LIVE147.H} fps={LIVE147.FPS} durationInFrames={LIVE147.DURACAO} />
    </Folder>
    <Folder name="003-ENv005">
      <Composition id="ENv005" component={ENv005} width={ENV005.W} height={ENV005.H} fps={ENV005.FPS} durationInFrames={ENV005.DURACAO} />
      <Composition id="ENv005Quadrado" component={ENv005Quadrado} width={ENV005.WQ} height={ENV005.HQ} fps={ENV005.FPS} durationInFrames={ENV005.DURACAO} />
    </Folder>
    <Folder name="004-ENv006">
      <Composition id="ENv006" component={ENv006} width={ENV006.W} height={ENV006.H} fps={ENV006.FPS} durationInFrames={ENV006.DURACAO} />
      <Composition id="ENv006Quadrado" component={ENv006Quadrado} width={ENV006.WQ} height={ENV006.HQ} fps={ENV006.FPS} durationInFrames={ENV006.DURACAO} />
    </Folder>
    <Folder name="005-ENv001">
      <Composition id="ENv001" component={ENv001} width={ENV001.W} height={ENV001.H} fps={ENV001.FPS} durationInFrames={ENV001.DURACAO} />
      <Composition id="ENv001Quadrado" component={ENv001Quadrado} width={ENV001.WQ} height={ENV001.HQ} fps={ENV001.FPS} durationInFrames={ENV001.DURACAO} />
    </Folder>
    <Folder name="005-ENv002">
      <Composition id="ENv002" component={ENv002} width={ENV002.W} height={ENV002.H} fps={ENV002.FPS} durationInFrames={ENV002.DURACAO} />
      <Composition id="ENv002Quadrado" component={ENv002Quadrado} width={ENV002.WQ} height={ENV002.HQ} fps={ENV002.FPS} durationInFrames={ENV002.DURACAO} />
    </Folder>
    <Folder name="005-ENv003">
      <Composition id="ENv003" component={ENv003} width={ENV003.W} height={ENV003.H} fps={ENV003.FPS} durationInFrames={ENV003.DURACAO} />
      <Composition id="ENv003Quadrado" component={ENv003Quadrado} width={ENV003.WQ} height={ENV003.HQ} fps={ENV003.FPS} durationInFrames={ENV003.DURACAO} />
    </Folder>
    <Folder name="006-ENv007">
      <Composition id="ENv007" component={ENv007} width={ENV007.W} height={ENV007.H} fps={ENV007.FPS} durationInFrames={ENV007.DURACAO} />
      <Composition id="ENv007Quadrado" component={ENv007Quadrado} width={ENV007.WQ} height={ENV007.HQ} fps={ENV007.FPS} durationInFrames={ENV007.DURACAO} />
    </Folder>
    <Folder name="007-ENv021">
      <Composition id="ENv021" component={ENv021} width={ENV021.W} height={ENV021.H} fps={ENV021.FPS} durationInFrames={ENV021.DURACAO} />
      <Composition id="ENv021Quadrado" component={ENv021Quadrado} width={ENV021.WQ} height={ENV021.HQ} fps={ENV021.FPS} durationInFrames={ENV021.DURACAO} />
    </Folder>
    <Folder name="007-ENv022">
      <Composition id="ENv022" component={ENv022} width={ENV022.W} height={ENV022.H} fps={ENV022.FPS} durationInFrames={ENV022.DURACAO} />
      <Composition id="ENv022Quadrado" component={ENv022Quadrado} width={ENV022.WQ} height={ENV022.HQ} fps={ENV022.FPS} durationInFrames={ENV022.DURACAO} />
    </Folder>
    <Folder name="007-ENv023">
      <Composition id="ENv023" component={ENv023} width={ENV023.W} height={ENV023.H} fps={ENV023.FPS} durationInFrames={ENV023.DURACAO} />
      <Composition id="ENv023Quadrado" component={ENv023Quadrado} width={ENV023.WQ} height={ENV023.HQ} fps={ENV023.FPS} durationInFrames={ENV023.DURACAO} />
    </Folder>
    <Folder name="007-ENv024">
      <Composition id="ENv024" component={ENv024} width={ENV024.W} height={ENV024.H} fps={ENV024.FPS} durationInFrames={ENV024.DURACAO} />
      <Composition id="ENv024Quadrado" component={ENv024Quadrado} width={ENV024.WQ} height={ENV024.HQ} fps={ENV024.FPS} durationInFrames={ENV024.DURACAO} />
    </Folder>
    <Folder name="007-ENv031">
      <Composition id="ENv031" component={ENv031} width={ENV031.W} height={ENV031.H} fps={ENV031.FPS} durationInFrames={ENV031.DURACAO} />
      <Composition id="ENv031Quadrado" component={ENv031Quadrado} width={ENV031.WQ} height={ENV031.HQ} fps={ENV031.FPS} durationInFrames={ENV031.DURACAO} />
    </Folder>
    <Folder name="008-ADvVenda001">
      <Composition id="ADvVenda001" component={ADvVenda001} width={ADVVENDA001.W} height={ADVVENDA001.H} fps={ADVVENDA001.FPS} durationInFrames={ADVVENDA001.DURACAO} />
      <Composition id="ADvVenda001Quadrado" component={ADvVenda001Quadrado} width={ADVVENDA001.WQ} height={ADVVENDA001.HQ} fps={ADVVENDA001.FPS} durationInFrames={ADVVENDA001.DURACAO} />
    </Folder>
    <Folder name="008-ADvVenda002">
      <Composition id="ADvVenda002" component={ADvVenda002} width={ADVVENDA002.W} height={ADVVENDA002.H} fps={ADVVENDA002.FPS} durationInFrames={ADVVENDA002.DURACAO} />
      <Composition id="ADvVenda002Quadrado" component={ADvVenda002Quadrado} width={ADVVENDA002.WQ} height={ADVVENDA002.HQ} fps={ADVVENDA002.FPS} durationInFrames={ADVVENDA002.DURACAO} />
    </Folder>
    <Folder name="008-ADvVenda003">
      <Composition id="ADvVenda003" component={ADvVenda003} width={ADVVENDA003.W} height={ADVVENDA003.H} fps={ADVVENDA003.FPS} durationInFrames={ADVVENDA003.DURACAO} />
      <Composition id="ADvVenda003Quadrado" component={ADvVenda003Quadrado} width={ADVVENDA003.WQ} height={ADVVENDA003.HQ} fps={ADVVENDA003.FPS} durationInFrames={ADVVENDA003.DURACAO} />
    </Folder>
    <Folder name="008-ADvVenda004">
      <Composition id="ADvVenda004" component={ADvVenda004} width={ADVVENDA004.W} height={ADVVENDA004.H} fps={ADVVENDA004.FPS} durationInFrames={ADVVENDA004.DURACAO} />
      <Composition id="ADvVenda004Quadrado" component={ADvVenda004Quadrado} width={ADVVENDA004.WQ} height={ADVVENDA004.HQ} fps={ADVVENDA004.FPS} durationInFrames={ADVVENDA004.DURACAO} />
    </Folder>
    <Folder name="009-ADv004aEd07">
      <Composition id="ADv004aEd07" component={ADv004aEd07} width={1080} height={1920} fps={ADV004A.FPS} durationInFrames={ADV004A.DURACAO} />
      <Composition id="ADv004aEd07Quadrado" component={ADv004aEd07Quadrado} width={1080} height={1080} fps={ADV004A.FPS} durationInFrames={ADV004A.DURACAO} />
    </Folder>
    <Folder name="009-ADv004bEd07">
      <Composition id="ADv004bEd07" component={ADv004bEd07} width={1080} height={1920} fps={ADV004B.FPS} durationInFrames={ADV004B.DURACAO} />
      <Composition id="ADv004bEd07Quadrado" component={ADv004bEd07Quadrado} width={1080} height={1080} fps={ADV004B.FPS} durationInFrames={ADV004B.DURACAO} />
    </Folder>
    <Folder name="009-ADv004cEd07">
      <Composition id="ADv004cEd07" component={ADv004cEd07} width={1080} height={1920} fps={ADV004C.FPS} durationInFrames={ADV004C.DURACAO} />
      <Composition id="ADv004cEd07Quadrado" component={ADv004cEd07Quadrado} width={1080} height={1080} fps={ADV004C.FPS} durationInFrames={ADV004C.DURACAO} />
      <Composition id="ADv004cEd07Motion" component={ADv004cEd07Motion} width={1080} height={1920} fps={ADV004C.FPS} durationInFrames={ADV004C.DURACAO} />
      <Composition id="ADv004cEd07MotionQuadrado" component={ADv004cEd07MotionQuadrado} width={1080} height={1080} fps={ADV004C.FPS} durationInFrames={ADV004C.DURACAO} />
    </Folder>
    <Folder name="010-ADv001aEd07">
      <Composition id="ADv001aEd07" component={ADv001aEd07} width={1080} height={1920} fps={ADV001AED07.FPS} durationInFrames={ADV001AED07.DURACAO} />
      <Composition id="ADv001aEd07Quadrado" component={ADv001aEd07Quadrado} width={1080} height={1080} fps={ADV001AED07.FPS} durationInFrames={ADV001AED07.DURACAO} />
    </Folder>
    <Folder name="010-ADv001bEd07">
      <Composition id="ADv001bEd07" component={ADv001bEd07} width={1080} height={1920} fps={ADV001BED07.FPS} durationInFrames={ADV001BED07.DURACAO} />
      <Composition id="ADv001bEd07Quadrado" component={ADv001bEd07Quadrado} width={1080} height={1080} fps={ADV001BED07.FPS} durationInFrames={ADV001BED07.DURACAO} />
    </Folder>
    <Folder name="010-ADv001cEd07">
      <Composition id="ADv001cEd07" component={ADv001cEd07} width={1080} height={1920} fps={ADV001CED07.FPS} durationInFrames={ADV001CED07.DURACAO} />
      <Composition id="ADv001cEd07Quadrado" component={ADv001cEd07Quadrado} width={1080} height={1080} fps={ADV001CED07.FPS} durationInFrames={ADV001CED07.DURACAO} />
    </Folder>
    <Folder name="011-ADv002Ed07">
      {([1, 2, 3, 4, 5] as const).map((n) => (
        <Composition key={n} id={`Ed07Destaque${n}`} component={Destaque} defaultProps={{n}} width={1080} height={1920} fps={60} durationInFrames={duracaoDestaque(n)} />
      ))}
      <Composition id="ADv002Ed07" component={ADv002Ed07} width={1080} height={1920} fps={60} durationInFrames={DURACAO_ADV002ED07} />
      <Composition id="ADv002Ed07Quadrado" component={ADv002Ed07Quadrado} width={1080} height={1080} fps={60} durationInFrames={DURACAO_ADV002ED07} />
      <Composition id="ADv002Ed07Curto" component={ADv002Ed07Curto} width={1080} height={1920} fps={60} durationInFrames={DURACAO_CURTO} />
      <Composition id="ADv002Ed07CurtoQuadrado" component={ADv002Ed07CurtoQuadrado} width={1080} height={1080} fps={60} durationInFrames={DURACAO_CURTO} />
    </Folder>
  </>
);
