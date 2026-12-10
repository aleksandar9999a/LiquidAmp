// React
import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'

// UI
import { ChipView } from '../../components/ChipView/ChipView'
import { CircleButtonView } from '../../components/CircleButtonView/CircleButtonView'
import { GlassPillView } from '../../components/GlassPillView/GlassPillView'
import { GlassSurfaceView } from '../../components/GlassSurfaceView/GlassSurfaceView'
import { H1View } from '../../components/H1View/H1View'
import { H2View } from '../../components/H2View/H2View'
import { H3View } from '../../components/H3View/H3View'
import { H4View } from '../../components/H4View/H4View'
import { H5View } from '../../components/H5View/H5View'
import { H6View } from '../../components/H6View/H6View'
import { IconButtonView } from '../../components/IconButtonView/IconButtonView'
import { LabelView } from '../../components/LabelView/LabelView'
import { primaryLabelColor, PrimaryButtonView } from '../../components/PrimaryButtonView/PrimaryButtonView'
import { PView } from '../../components/PView/PView'
import { SegmentButtonView } from '../../components/SegmentButtonView/SegmentButtonView'
import { SmallView } from '../../components/SmallView/SmallView'
import { SpanView } from '../../components/SpanView/SpanView'
import { TabButtonView } from '../../components/TabButtonView/TabButtonView'
import { ToolButtonView } from '../../components/ToolButtonView/ToolButtonView'
import { TransportButtonView } from '../../components/TransportButtonView/TransportButtonView'

// DataSources
import { languages, setLanguage } from '../../../../localization/dataSources/localizationDataSource/localizationDataSource'
import { setGlassMode } from '../../../dataSources/themeDataSource/themeDataSource'

// Types
import { Language } from '../../../../localization/types/language/language'
import { GlassMode } from '../../../types/glassMode/glassMode'

// Third-Party Libs
import { SymbolView } from 'expo-symbols'
import { SafeAreaView } from 'react-native-safe-area-context'

// Hooks
import { useLocalization } from '../../../../localization/hooks/useLocalization/useLocalization'
import { useTheme } from '../../../hooks/useTheme/useTheme'


const primaryIconSize = 15
const circleIconSize = 20
const transportIconSize = 21
const markIconSize = 12
const tabIconSize = 24
const bareIconSize = 20
const songsSegment = 'songs'
const albumsSegment = 'albums'
const libraryTab = 'library'
const playlistsTab = 'playlists'

export function ThemeGalleryScreen() {
  const theme = useTheme()
  const localization = useLocalization()
  const [pressedName, setPressedName] = useState('None')
  const [isShuffleOn, setIsShuffleOn] = useState(true)
  const [isFilterOn, setIsFilterOn] = useState(true)
  const [isTransportOn, setIsTransportOn] = useState(true)
  const [segment, setSegment] = useState(songsSegment)
  const [tab, setTab] = useState(libraryTab)

  function handlePausePress() {
    setPressedName('Pause')
  }

  function handleShufflePress() {
    setPressedName('Shuffle')
  }

  function handleAllPress() {
    setIsFilterOn((isActive) => !isActive)
    setPressedName('All')
  }

  function handleMorePress() {
    setPressedName('More')
  }

  function handleNextPress() {
    setPressedName('Next')
  }

  function handleClearPress() {
    setPressedName('Clear')
  }

  function handlePreviousPress() {
    setPressedName('Previous')
  }

  function handlePlayPress() {
    setIsTransportOn((isActive) => !isActive)
    setPressedName('Play')
  }

  function handleShuffleChipPress() {
    setIsShuffleOn((isActive) => !isActive)
    setPressedName('SHUFFLE')
  }

  function handleMarkPress() {
    setPressedName('MARK')
  }

  function handleAddPress() {
    setPressedName('ADD')
  }

  function handleSongsPress() {
    setSegment(songsSegment)
    setPressedName('Songs')
  }

  function handleAlbumsPress() {
    setSegment(albumsSegment)
    setPressedName('Albums')
  }

  function handleLibraryPress() {
    setTab(libraryTab)
    setPressedName('Library')
  }

  function handlePlaylistsPress() {
    setTab(playlistsTab)
    setPressedName('Playlists')
  }

  function handleGlassPress() {
    setGlassMode(GlassMode.Glass)
    setPressedName('Glass')
  }

  function handleBlurPress() {
    setGlassMode(GlassMode.Blur)
    setPressedName('Blur')
  }

  function handleSolidPress() {
    setGlassMode(GlassMode.Solid)
    setPressedName('Solid')
  }

  function handleEnglishPress() {
    setLanguage(Language.English)
  }

  function handleBulgarianPress() {
    setLanguage(Language.Bulgarian)
  }

  const pressByLanguage: Record<Language, () => void> = {
    [Language.English]: handleEnglishPress,
    [Language.Bulgarian]: handleBulgarianPress,
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.color.board }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.group}>
          <LabelView style={{ color: theme.color.amber }}>
            TEXT
          </LabelView>

          <H1View style={{ color: theme.color.text }}>
            Night Drive
          </H1View>

          <H2View style={{ color: theme.color.text }}>
            Midnight Drive
          </H2View>

          <H3View style={{ color: theme.color.text }}>
            Neon Harbor
          </H3View>

          <H4View style={{ color: theme.color.text }}>
            Drop
          </H4View>

          <H5View style={{ color: theme.color.text }}>
            Pause
          </H5View>

          <H6View style={{ color: theme.color.text }}>
            Harbor Lights
          </H6View>

          <PView style={{ color: theme.color.text }}>
            Neon Harbor · 3:51
          </PView>

          <SmallView style={{ color: theme.color.textSecondary }}>
            Velvet Static
          </SmallView>

          <SpanView style={{ color: theme.color.lcd }}>
            3. NEON HARBOR
          </SpanView>

          <LabelView style={{ color: theme.color.text }}>
            LIQUIDAMP
          </LabelView>
        </View>

        <View style={styles.group}>
          <LabelView style={{ color: theme.color.amber }}>
            BUTTONS
          </LabelView>

          <PrimaryButtonView
            fillColor={theme.color.amber}
            icon={
              <SymbolView
                name="pause"
                size={primaryIconSize}
                tintColor={primaryLabelColor}
              />
            }
            label={localization.dict.pause}
            onPress={handlePausePress}
            size="large"
          />

          <View style={styles.row}>
            <GlassPillView
              color={theme.color.textSecondary}
              glassMode={theme.glassMode}
              icon={
                <SymbolView
                  name="shuffle"
                  size={primaryIconSize}
                  tintColor={theme.color.text}
                />
              }
              label={localization.dict.shuffle}
              onPress={handleShufflePress}
              selectedColor={theme.color.text}
              size="regular"
              surface={theme.surface}
            />

            <GlassPillView
              color={theme.color.textSecondary}
              glassMode={theme.glassMode}
              active={isFilterOn}
              label="All"
              onPress={handleAllPress}
              selectedColor={theme.color.text}
              size="filter"
              surface={theme.surface}
            />
          </View>

          <View style={styles.row}>
            <CircleButtonView
              accessibilityLabel="More"
              glassMode={theme.glassMode}
              icon={
                <SymbolView
                  name="ellipsis"
                  size={circleIconSize}
                  tintColor={theme.color.text}
                />
              }
              onPress={handleMorePress}
              size="bar"
              surface={theme.surface}
            />

            <IconButtonView
              accessibilityLabel="Next"
              icon={
                <SymbolView
                  name="forward.fill"
                  size={bareIconSize}
                  tintColor={theme.color.text}
                />
              }
              onPress={handleNextPress}
              size="mini"
            />

            <IconButtonView
              accessibilityLabel="Clear"
              icon={
                <SymbolView
                  name="xmark"
                  size={bareIconSize}
                  tintColor={theme.color.textTertiary}
                />
              }
              onPress={handleClearPress}
              size="clear"
            />
          </View>

          <GlassSurfaceView
            glassMode={theme.glassMode}
            interactive
            style={styles.transportRow}
            surface={theme.surface}
          >
            <TransportButtonView
              accessibilityLabel="Previous"
              icon={
                <SymbolView
                  name="backward.fill"
                  size={transportIconSize}
                  tintColor={theme.color.text}
                />
              }
              ledColor={theme.color.lcd}
              ledFaintColor={theme.color.lcdFaint}
              onPress={handlePreviousPress}
            />

            <TransportButtonView
              accessibilityLabel={localization.dict.play}
              icon={
                <SymbolView
                  name="play.fill"
                  size={transportIconSize}
                  tintColor={theme.color.text}
                />
              }
              active={isTransportOn}
              ledColor={theme.color.lcd}
              ledFaintColor={theme.color.lcdFaint}
              onPress={handlePlayPress}
            />
          </GlassSurfaceView>

          <View style={styles.row}>
            <ChipView
              color={theme.color.textSecondary}
              glassMode={theme.glassMode}
              active={isShuffleOn}
              label={localization.dict.shuffle}
              ledColor={theme.color.lcd}
              ledFaintColor={theme.color.lcdFaint}
              markedColor={theme.color.amber}
              onPress={handleShuffleChipPress}
              selectedColor={theme.color.text}
              surface={theme.surface}
            />

            <ChipView
              color={theme.color.textSecondary}
              glassMode={theme.glassMode}
              icon={
                <SymbolView
                  name="bookmark"
                  size={markIconSize}
                  tintColor={theme.color.amber}
                />
              }
              marked
              label="MARK"
              ledColor={theme.color.lcd}
              ledFaintColor={theme.color.lcdFaint}
              markedColor={theme.color.amber}
              onPress={handleMarkPress}
              selectedColor={theme.color.text}
              surface={theme.surface}
            />

            <ToolButtonView
              color={theme.color.textSecondary}
              glassMode={theme.glassMode}
              label="ADD"
              onPress={handleAddPress}
              surface={theme.surface}
            />
          </View>

          <GlassSurfaceView
            glassMode={theme.glassMode}
            interactive
            style={styles.modeRow}
            surface={theme.surface}
          >
            <SegmentButtonView
              color={theme.color.textSecondary}
              active={segment === songsSegment}
              label={localization.dict.songs}
              onPress={handleSongsPress}
              selectedColor={theme.color.text}
              style={styles.segment}
            />

            <SegmentButtonView
              color={theme.color.textSecondary}
              active={segment === albumsSegment}
              label={localization.dict.albums}
              onPress={handleAlbumsPress}
              selectedColor={theme.color.text}
              style={styles.segment}
            />
          </GlassSurfaceView>

          <GlassSurfaceView
            glassMode={theme.glassMode}
            interactive
            style={styles.tabRow}
            surface={theme.surface}
          >
            <TabButtonView
              color={theme.color.textSecondary}
              icon={
                <SymbolView
                  name="music.note"
                  size={tabIconSize}
                  tintColor={tab === libraryTab ? theme.color.amber : theme.color.textSecondary}
                />
              }
              active={tab === libraryTab}
              label={localization.dict.library}
              onPress={handleLibraryPress}
              selectedColor={theme.color.amber}
            />

            <TabButtonView
              color={theme.color.textSecondary}
              icon={
                <SymbolView
                  name="list.bullet"
                  size={tabIconSize}
                  tintColor={tab === playlistsTab ? theme.color.amber : theme.color.textSecondary}
                />
              }
              active={tab === playlistsTab}
              label={localization.dict.playlists}
              onPress={handlePlaylistsPress}
              selectedColor={theme.color.amber}
            />
          </GlassSurfaceView>
        </View>

        <View style={styles.group}>
          <LabelView style={{ color: theme.color.amber }}>
            MODE
          </LabelView>

          <GlassSurfaceView
            glassMode={theme.glassMode}
            interactive
            style={styles.modeRow}
            surface={theme.surface}
          >
            <SegmentButtonView
              color={theme.color.textSecondary}
              active={theme.glassMode === GlassMode.Glass}
              label={localization.dict.glass}
              onPress={handleGlassPress}
              selectedColor={theme.color.text}
              style={styles.segment}
            />

            <SegmentButtonView
              color={theme.color.textSecondary}
              active={theme.glassMode === GlassMode.Blur}
              label={localization.dict.blur}
              onPress={handleBlurPress}
              selectedColor={theme.color.text}
              style={styles.segment}
            />

            <SegmentButtonView
              color={theme.color.textSecondary}
              active={theme.glassMode === GlassMode.Solid}
              label={localization.dict.solid}
              onPress={handleSolidPress}
              selectedColor={theme.color.text}
              style={styles.segment}
            />
          </GlassSurfaceView>

          <SmallView style={{ color: theme.color.textSecondary }}>
            {`Last press: ${pressedName}`}
          </SmallView>
        </View>

        <View style={styles.group}>
          <LabelView style={{ color: theme.color.amber }}>
            {localization.dict.language}
          </LabelView>

          <GlassSurfaceView
            glassMode={theme.glassMode}
            interactive
            style={styles.modeRow}
            surface={theme.surface}
          >
            {languages.map((option) => (
              <SegmentButtonView
                key={option.code}
                color={theme.color.textSecondary}
                active={localization.language === option.code}
                label={option.language}
                onPress={pressByLanguage[option.code]}
                selectedColor={theme.color.text}
                style={styles.segment}
              />
            ))}
          </GlassSurfaceView>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  content: {
    gap: 28,
    padding: 24,
  },
  group: {
    gap: 12,
  },
  modeRow: {
    borderRadius: 999,
    flexDirection: 'row',
    padding: 3,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  screen: {
    flex: 1,
  },
  segment: {
    flex: 1,
  },
  tabRow: {
    borderRadius: 999,
    flexDirection: 'row',
    padding: 4,
  },
  transportRow: {
    borderRadius: 999,
    flexDirection: 'row',
    padding: 5,
  },
})
