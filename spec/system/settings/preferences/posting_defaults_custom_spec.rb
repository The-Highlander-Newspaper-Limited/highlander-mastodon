# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Settings preferences posting defaults page' do
  let(:user) { Fabricate :user }

  before { sign_in user }

  it 'only offers public visibility, with a discoverable toggle for quiet public' do
    visit settings_preferences_posting_defaults_path

    options = page
      .find("select[name='user[settings_attributes][split_default_privacy]']")
      .all('option').pluck(:value)

    expect(options).to contain_exactly('public')
    expect(page).to have_field('user[settings_attributes][split_default_privacy_discoverable]', type: 'checkbox')
  end

  it 'saves quiet public when the discoverable toggle is unchecked' do
    visit settings_preferences_posting_defaults_path

    uncheck 'user[settings_attributes][split_default_privacy_discoverable]'
    click_on submit_button

    expect(user.reload.setting_default_privacy).to eq('unlisted')
  end
end
